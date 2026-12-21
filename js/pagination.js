// 调用方负责渲染，分页组件不直接读取数据源
export function paginate(list, nav, count, render, minBottom = () => 0) {
    if (!count) return;
    let page = 1;
    let total = 1;
    let size = 1;
    let listTop = 0;
    const previous = document.createElement('button');
    const next = document.createElement('button');
    const numbers = document.createElement('div');
    const status = document.createElement('span');
    previous.textContent = '上一页';
    next.textContent = '下一页';
    status.setAttribute('aria-live', 'polite');
    nav.replaceChildren(previous, numbers, status, next);
    nav.hidden = false;

    function show(target) {
        page = target;
        const start = (page - 1) * size;
        const end = Math.min(start + size, count);
        render(start, end);
        list.classList.toggle('sparse', end - start < size * .7);
        nav.hidden = total <= 1;
        previous.disabled = page === 1;
        next.disabled = page === total;
        status.textContent = page + ' / ' + total;
        numbers.replaceChildren();
       
        let slots;
        if (total <= 7) slots = Array.from({ length: total }, (_, i) => i + 1);
        else if (page <= 4) slots = [1, 2, 3, 4, 5, '»', total];
        else if (page >= total - 3) slots = [1, '«', total - 4, total - 3, total - 2, total - 1, total];
        else slots = [1, '«', page - 1, page, page + 1, '»', total];

        for (const slot of slots) {
            const button = document.createElement('button');
            if (typeof slot === 'string') {
                const back = slot === '«';
                const destination = Math.max(1, Math.min(total, page + (back ? -5 : 5)));
                button.dataset.page = destination;
                button.dataset.arrow = slot;
                button.textContent = '…';
                button.setAttribute('aria-label', '跳至第 ' + destination + ' 页');
            } else {
                button.dataset.page = slot;
                button.textContent = slot;
                button.setAttribute('aria-label', '第' + slot + '页');
                if (slot === page) button.setAttribute('aria-current', 'page');
            }
            numbers.append(button);
        }
    }

    function fit() {
        //在浏览器绘制前集中测量所有条目
        list.style.removeProperty('min-height');
        list.classList.remove('sparse');
        list.classList.add('paged');
        render(0, count);
        nav.hidden = false;
        const bounds = list.getBoundingClientRect();
        const offsets = [0];
        for (const row of list.children) {
            offsets.push(row.getBoundingClientRect().bottom - bounds.top);
        }
        listTop = bounds.top + window.scrollY;
        const bottom = Math.max(window.innerHeight - 20, minBottom());
        const height = Math.ceil(Math.max(offsets[Math.min(6, count)], bottom - listTop - nav.offsetHeight));
        const anchor = (page - 1) * size;
       
        size = Math.min(count, Math.max(1, Math.floor(height * count / Math.max(bounds.height, 1))));
        while (size > 1) {
            let fits = true;
            for (let start = 0; start < count; start += size) {
                if (offsets[Math.min(start + size, count)] - offsets[start] > height) {
                    fits = false;
                    break;
                }
            }
            if (fits) break;
            size--;
        }
        total = Math.ceil(count / size);
        list.classList.toggle('paged', total > 1);
        if (total > 1) list.style.minHeight = height + 'px';
        show(Math.floor(anchor / size) + 1);
    }

    nav.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button || button.disabled || button.hasAttribute('aria-current')) return;
        show(button === previous ? page - 1 : button === next ? page + 1 : Number(button.dataset.page));
        if (!button.isConnected || button.disabled) {
            const current = numbers.querySelector('[aria-current]');
            const fallback = previous.disabled ? next : previous;
            (current.offsetWidth ? current : fallback).focus({ preventScroll: true });
        }
    });

    fit();
   
    if (document.readyState !== 'complete') {
        window.addEventListener('load', () => {
            if (Math.abs(list.getBoundingClientRect().top + window.scrollY - listTop) > 1) fit();
        }, { once: true });
    }
    let timer;
    window.addEventListener('resize', () => {
        clearTimeout(timer);
        timer = setTimeout(fit, 180);
    });
}
