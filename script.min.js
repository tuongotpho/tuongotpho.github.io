// Trang chu Tuong Ot Bong Ot
//
// File nay KHONG chua bot token va khong goi API nao.
//
// Trang chu chi lam nhiem vu gioi thieu. Moi viec dat hang deu chuyen sang
// app.html, con lien he gap thi goi hotline hoac nhan Zalo.
//
// Gio hang cu va form lien he cu deu da duoc go bo: gio hang chua bao gio
// hoat dong (khong he co nut "them vao gio"), con form lien he thi trung
// lap voi luong dat hang.

const HOTLINE = '0982722036';

// Telegram Mini App SDK - co the trang chu duoc mo tu trong Telegram
const tgApp = (typeof window !== 'undefined' && window.Telegram && window.Telegram.WebApp)
    ? window.Telegram.WebApp
    : null;

if (tgApp) {
    try {
        tgApp.ready();
        tgApp.expand();
    } catch (e) {
        console.warn('Telegram WebApp Init Warning:', e);
    }
}

document.addEventListener('DOMContentLoaded', function () {
    initSmoothScroll();
    initNavToggle();
});

// Nut 3 gach tren dien thoai.
// Nut "Dat Mua" nam ngoai .nav-menu nen luon hien, khong bi thu vao day.
function initNavToggle() {
    const nut = document.getElementById('navToggle');
    const menu = document.getElementById('navMenu');
    if (!nut || !menu) return;

    const dat = mo => {
        menu.classList.toggle('open', mo);
        nut.setAttribute('aria-expanded', String(mo));
        nut.setAttribute('aria-label', mo ? 'Đóng menu' : 'Mở menu');
    };

    nut.addEventListener('click', () => dat(!menu.classList.contains('open')));

    // Chon xong mot muc thi dong menu lai
    menu.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', () => dat(false)));

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && menu.classList.contains('open')) dat(false);
    });

    // Quay ve man hinh rong thi bo trang thai mo de menu hien binh thuong
    window.matchMedia('(min-width: 769px)').addEventListener('change', e => {
        if (e.matches) dat(false);
    });
}

function initSmoothScroll() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href') || '';
            if (!href.startsWith('#')) return;

            const target = document.getElementById(href.substring(1));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

function callNow() {
    if (typeof gtag !== 'undefined') {
        gtag('event', 'goi_dien_dat_hang', {
            event_category: 'lien_he',
            event_label: 'nut_goi_ngay',
            value: 1
        });
    }
    window.location.href = `tel:${HOTLINE}`;
}

function contactZalo() {
    if (typeof gtag !== 'undefined') {
        gtag('event', 'lien_he_zalo', {
            event_category: 'lien_he',
            event_label: 'nut_zalo',
            value: 1
        });
    }
    window.open(`https://zalo.me/${HOTLINE}`, '_blank');
}
