'use strict';
// Only read the website's public announcement dialog, using a fresh visitor context.
const {setTimeout: delay} = require('node:timers/promises');
const HOME = 'https://www.znyhai.com/zh-CN/home';

function isoDate(year, month, day) {
  const iso = [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
  const date = new Date(iso + 'T00:00:00Z');
  if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== iso) {
    throw Error('公告日期无效');
  }
  return iso;
}

function parseDialog(raw) {
  const footer = raw.match(/\n(\d+)\s*\/\s*(\d+)\s*·\s*(\d{4})\/(\d{1,2})\/(\d{1,2})\s*(?:保存为图片)?\s*$/);
  if (!footer || +footer[1] !== 1 || +footer[2] < 1) throw Error('未读到最新一期公告页码');
  const date = isoDate(...footer.slice(3, 6));
  const lines = raw.slice(0, footer.index).split(/\r?\n/).map(s => s.trim())
    .filter(s => s && s !== '系统公告' && !/^共\s*\d+\s*条公告$/.test(s));
  const body = lines.join('\n');
  const header = /^(?:Product Update|产品更新)\s*·\s*(\d{4})\.(\d{1,2})\.(\d{1,2})(?:\s*[/–→-]\s*(?:(\d{4})\.)?(\d{1,2})\.(\d{1,2}))?$/im.exec(body);
  if (!header) throw Error('公告缺少产品更新日期');
  const start = isoDate(...header.slice(1, 4));
  const end = header[5] ? isoDate(header[4] || String(+header[1] + Number(+header[5] < +header[2])), header[5], header[6]) : start;
  if (start > end || end !== date) throw Error('公告正文与页脚日期不一致');
  if (body.length < 100 || body.length > 40000 || /加载中|获取公告失败|正在载入/.test(body)) {
    throw Error('公告正文不完整');
  }
  const sections = [...body.matchAll(/^(\d{2})\n([^\n]{1,50})\n(\d+)\s*项$/gm)];
  if (!sections.length || sections[0].index <= header.index + header[0].length + 8) {
    throw Error('缺少公告标题或分区');
  }
  for (const [i, section] of sections.entries()) {
    const text = body.slice(section.index + section[0].length, sections[i + 1]?.index).trim();
    const count = +section[3];
    if (+section[1] !== i + 1 || !count || text.split('\n').length < count || text.length < 6 * count) {
      throw Error('公告分区缺失或条目不完整');
    }
  }
  return {date, body};
}

async function readStable(dialog) {
  let prior, lastError;
  const deadline = Date.now() + 16000;
  do {
    try {
      const issue = parseDialog(await dialog.innerText({timeout: 2000}));
      if (prior && prior.body === issue.body && prior.date === issue.date) return issue;
      prior = issue;
    } catch (error) {
      prior = null;
      lastError = error;
    }
    await delay(350);
  } while (Date.now() < deadline);
  throw lastError || Error('公告尚未稳定');
}

function checkImage(data) {
  if (data.length < 4096 || data.length > 32 * 1024 * 1024 ||
      data.toString('hex', 0, 8) !== '89504e470d0a1a0a' ||
      data.toString('ascii', 12, 16) !== 'IHDR' ||
      data.toString('ascii', data.length - 8, data.length - 4) !== 'IEND') {
    throw Error('公告图片不是完整 PNG');
  }
  const w = data.readUInt32BE(16), h = data.readUInt32BE(20);
  if (w < 500 || h < 400 || w * h > 60e6) throw Error('公告图片尺寸异常');
  return data;
}

async function exportPng(page, dialog) {
  const button = dialog.getByRole('button', {name: '保存为图片', exact: true}).first();
  if (!await button.isVisible()) throw Error('未找到公告导出按钮');
  const [download] = await Promise.all([
    page.waitForEvent('download', {timeout: 20000}),
    button.click({timeout: 5000})
  ]);
  const parts = [];
  let size = 0;
  for await (const chunk of await download.createReadStream()) {
    size += chunk.length;
    if (size > 32 * 1024 * 1024) {
      await download.cancel();
      throw Error('公告图片过大');
    }
    parts.push(chunk);
  }
  return checkImage(Buffer.concat(parts));
}

async function captureFullDialog(page, dialog) {
  // The announcement scrolls inside a fixed-size dialog. Enlarge the viewport
  // and release only its visible scroll containers before taking a screenshot.
  const height = await dialog.evaluate(root => {
    let extra = 0;
    for (const node of [root, ...root.querySelectorAll('*')]) {
      if (!node.clientHeight || node.scrollHeight <= node.clientHeight + 2) continue;
      if (!/auto|scroll|hidden|clip/.test(getComputedStyle(node).overflowY)) continue;
      extra += node.scrollHeight - node.clientHeight;
      node.style.setProperty('max-height', 'none', 'important');
      node.style.setProperty('height', 'auto', 'important');
      node.style.setProperty('overflow-y', 'visible', 'important');
    }
    return Math.ceil(Math.max(root.scrollHeight, root.clientHeight + extra) + 320);
  });
  if (height > 16000) throw Error('公告过长，截图可能被截断');
  await page.setViewportSize({width: 1440, height: Math.max(1080, height)});
  const box = await dialog.boundingBox();
  const clipped = await dialog.evaluate(root => [root, ...root.querySelectorAll('*')].some(node =>
    node.clientHeight && node.scrollHeight > node.clientHeight + 4 &&
    /auto|scroll|hidden|clip/.test(getComputedStyle(node).overflowY) && node.innerText?.trim()));
  if (!box || box.y < 0 || box.y + box.height > page.viewportSize().height || clipped) {
    throw Error('公告截图未完整覆盖正文');
  }
  return checkImage(await dialog.screenshot({type:'png', animations:'disabled'}));
}

function verifyPage(page) {
  const url = new URL(page.url());
  if (url.origin + url.pathname !== HOME) throw Error('访客页发生跳转，未采集公告');
}

async function collect(browser, day) {
  const context = await browser.newContext({
    locale: 'zh-CN', timezoneId: 'Asia/Shanghai', acceptDownloads: true,
    viewport: {width: 1440, height: 930}, deviceScaleFactor: 1
  });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(16000);
    const response = await page.goto(HOME, {waitUntil: 'domcontentloaded', timeout: 45000});
    if (!response?.ok()) throw Error('官网首页响应异常');
    verifyPage(page);
    const open = page.getByRole('button', {name: '系统公告', exact: true});
    await open.waitFor({timeout: 35000});
    const dialog = page.getByRole('dialog').filter({hasText: '系统公告'}).first();
    if (!await dialog.isVisible()) {
      const dismiss = page.getByText('知道了', {exact:true}).first();
      if (await dismiss.isVisible()) await dismiss.click();
      await open.click();
    }
    await dialog.waitFor();
    const issue = await readStable(dialog);
    verifyPage(page);
    if (day && issue.date < day) return issue;
    if (day && issue.date > day) throw Error('原站公告日期超前');
    let image;
    try {
      image = await exportPng(page, dialog);
    } catch {
      verifyPage(page);
      image = await captureFullDialog(page, dialog);
    }
    verifyPage(page);
    const finalIssue = await readStable(dialog);
    if (finalIssue.body !== issue.body || finalIssue.date !== issue.date) {
      throw Error('导出期间公告发生变化，请稍后再试');
    }
    return {...issue, image};
  } finally {
    await context.close();
  }
}

module.exports = {collect, parseDialog, checkImage};
