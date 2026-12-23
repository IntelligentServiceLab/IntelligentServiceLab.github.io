import { paginate } from '../js/pagination.js';

const list = document.querySelector('#news-list');
const status = document.querySelector('#news-status');

function newsRow({ date, category, text }) {
    const row = document.createElement('li');
    const time = document.createElement('time');
    time.dateTime = date.replaceAll('.', '-');
    time.textContent = date;
    const label = document.createElement('b');
    label.textContent = '【' + category + '】';
    const body = document.createElement('div');
    // 对**之间的文字加粗
    text.split(/\*\*(.+?)\*\*/g).forEach((part, index) => {
        if (index % 2 === 0) return body.append(part);
        const strong = document.createElement('strong');
        strong.textContent = part;
        body.append(strong);
    });
    row.append(time, label, body);
    return row;
}

async function loadNews() {
    const response = await fetch('./近期要闻.json');
    if (!response.ok) throw new Error(response.statusText);
    const items = await response.json();
    if (!items.length) {
        status.textContent = '暂无要闻';
        return;
    }
    const sidebar = document.querySelector('#nav');
    const lastButton = sidebar.querySelector('.social-btns .btn:last-child');
    const layout = document.querySelector('.main-box');
    paginate(list, document.querySelector('#news-pages'), items.length, (start, end) => {
        list.replaceChildren(...items.slice(start, end).map(newsRow));
    }, () => {
       
        const buttonBottom = lastButton.getBoundingClientRect().bottom - sidebar.getBoundingClientRect().top;
        return layout.getBoundingClientRect().top + window.scrollY
            + parseFloat(getComputedStyle(sidebar).marginTop)
            + Math.max(sidebar.offsetHeight - 20, buttonBottom);
    });
}

loadNews().catch(error => {
    status.textContent = '要闻加载失败，请刷新页面重试。';
    console.error(error);
});
