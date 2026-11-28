/**
 * MANGALA BOOK STALL (মঙ্গলা বুক স্টল) - Client Script
 * Lightweight, accessible interactions, offline QR code, live store open status,
 * social sharing, and dynamic book price & discount checker (/api/books).
 */

(function () {
  'use strict';

  const STORE_CONFIG = {
    name: 'মঙ্গলা বুক স্টল',
    phone1: '8145265661', // প্রধান মোবাইল নম্বর
    phone2: '7602102923', // বিকল্প মোবাইল নম্বর
    openHour: 7,          // সকাল ৭টা
    closeHour: 21         // রাত ৯টা (21:00)
  };

  document.addEventListener('DOMContentLoaded', function () {
    // ------------------------------------------
    // 1. MOBILE DRAWER NAVIGATION
    // ------------------------------------------
    const mobileToggle = document.getElementById('mobileToggle');
    const navMenu = document.getElementById('navMenu');
    const drawerCloseBtn = document.getElementById('drawerCloseBtn');
    const navLinks = document.querySelectorAll('.nav-link');

    function openMenu() {
      if (!navMenu) return;
      navMenu.classList.add('open');
      document.body.classList.add('drawer-open');
      if (mobileToggle) {
        mobileToggle.setAttribute('aria-expanded', 'true');
        mobileToggle.setAttribute('aria-label', 'মেনু বন্ধ করুন');
      }
      if (drawerCloseBtn) {
        drawerCloseBtn.focus();
      }
    }

    function closeMenu() {
      if (!navMenu) return;
      navMenu.classList.remove('open');
      document.body.classList.remove('drawer-open');
      if (mobileToggle) {
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileToggle.setAttribute('aria-label', 'মেনু খুলুন');
        mobileToggle.textContent = '☰';
      }
    }

    if (mobileToggle) {
      mobileToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        if (navMenu && navMenu.classList.contains('open')) {
          closeMenu();
        } else {
          openMenu();
        }
      });
    }

    if (drawerCloseBtn) {
      drawerCloseBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        closeMenu();
        if (mobileToggle) mobileToggle.focus();
      });
    }

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });

    document.addEventListener('click', function (e) {
      if (navMenu && navMenu.classList.contains('open')) {
        if (!navMenu.contains(e.target) && (!mobileToggle || !mobileToggle.contains(e.target))) {
          closeMenu();
        }
      }
    });

    // ------------------------------------------
    // 2. LIVE STORE OPEN/CLOSED STATUS BADGE
    // ------------------------------------------
    const openStatusEl = document.getElementById('openStatus');

    function updateOpenStatus() {
      if (!openStatusEl) return;
      const now = new Date();
      const currentHour = now.getHours();
      const isOpen = currentHour >= STORE_CONFIG.openHour && currentHour < STORE_CONFIG.closeHour;

      if (isOpen) {
        openStatusEl.className = 'store-status-badge open';
        openStatusEl.innerHTML = '<span class="status-pulse"></span>এখন দোকান খোলা আছে (সকাল ৭টা - রাত ৯টা)';
      } else {
        openStatusEl.className = 'store-status-badge closed';
        openStatusEl.innerHTML = '<span class="status-dot-closed"></span>এখন দোকান বন্ধ (খোলার সময়: সকাল ৭টা)';
      }
    }

    updateOpenStatus();
    setInterval(updateOpenStatus, 60000);

    // ------------------------------------------
    // 3. PHONE CALL BUTTONS HANDLER
    // ------------------------------------------
    const navCallBtn = document.getElementById('navCallBtn');
    if (navCallBtn && STORE_CONFIG.phone1) {
      navCallBtn.setAttribute('href', 'tel:' + STORE_CONFIG.phone1);
    }

    // ------------------------------------------
    // 4. BOOK PRICE & DISCOUNT CHECKER (/api/books)
    // ------------------------------------------
    let books = [];
    const classSelect = document.getElementById('classSelect');
    const companySelect = document.getElementById('companySelect');
    const typeSelect = document.getElementById('typeSelect');
    const subjectSelect = document.getElementById('subjectSelect');
    const priceResult = document.getElementById('priceResult');

    function showPrice() {
      if (!classSelect || !companySelect || !typeSelect || !subjectSelect || !priceResult) return;

      const d = books.find(function (b) {
        return (
          String(b.class) === classSelect.value &&
          b.company === companySelect.value &&
          b.type === typeSelect.value &&
          b.subject === subjectSelect.value
        );
      });

      if (d) {
        const printing = Number(d.printing_price);
        const discount = Number(d.discount_percent || 0);
        const finalPrice = printing - (printing * discount) / 100;
        const waMsg = encodeURIComponent(
          'নমস্কার, মঙ্গলা বুক স্টল থেকে এই বইটি সম্পর্কে জানতে চাই:\n' +
          'বই: ' + d.subject + ' (ক্লাস ' + d.class + ')\n' +
          'প্রকাশনী: ' + d.company + ' (' + d.type + ')\n' +
          'ছাড়ের পর দাম: ₹' + finalPrice.toFixed(2)
        );

        priceResult.innerHTML =
          '<div class="price-layout">' +
            '<div class="book-cover">' +
              '<b>📚 ' + d.subject + '</b>' +
              '<small>ক্লাস ' + d.class + '<br>' + d.company + '<br>' + d.type + '<br>লেখক: ' + (d.author || 'লেখকের নাম দেওয়া হয়নি') + '</small>' +
            '</div>' +
            '<div class="price-info">' +
              '<div class="price-mrp">Printing দাম: <b>₹' + printing.toFixed(2) + '</b></div>' +
              '<div class="price-discount">আপনার ছাড়: <span>' + discount + '%</span></div>' +
              '<div class="price-final">ছাড়ের পর দাম: <b>₹' + finalPrice.toFixed(2) + '</b></div>' +
              '<div class="price-actions">' +
                '<a href="https://wa.me/91' + STORE_CONFIG.phone1 + '?text=' + waMsg + '" target="_blank" rel="noopener" class="price-wa-btn">💬 WhatsApp-এ অর্ডার / খোঁজ নিন</a>' +
              '</div>' +
            '</div>' +
          '</div>';
      } else if (classSelect.value && companySelect.value && typeSelect.value && subjectSelect.value) {
        const queryMsg = encodeURIComponent(
          'নমস্কার, মঙ্গলা বুক স্টলে ক্লাস ' + classSelect.value + ' - ' + companySelect.value + ' (' + typeSelect.value + ') - ' + subjectSelect.value + ' বইটি কি পাওয়া যাবে?'
        );
        priceResult.innerHTML =
          '<div class="price-empty-state">' +
            '<p>এই selection-এর বইয়ের তথ্য শীঘ্রই যোগ করা হবে।</p>' +
            '<a href="https://wa.me/91' + STORE_CONFIG.phone1 + '?text=' + queryMsg + '" target="_blank" rel="noopener" class="price-wa-btn">💬 সরাসরি WhatsApp-এ দাম জানুন</a>' +
          '</div>';
      } else {
        priceResult.innerHTML = 'চারটি option নির্বাচন করলে বইয়ের Printing দাম ও আপনার ছাড় দেখাবে।';
      }
    }

    function updateSubjects() {
      if (!subjectSelect) return;
      const common = ['বাংলা', 'ইংরেজি', 'গণিত', 'বিজ্ঞান', 'ইতিহাস', 'ভূগোল'];
      const advanced = [
        'বিজ্ঞান', 'পদার্থবিদ্যা (Physics)', 'রসায়নবিদ্যা (Chemistry)', 'গণিত (Mathematics)',
        'জীববিদ্যা (Biological Science / Biology)', 'কম্পিউটার সায়েন্স (Computer Science)',
        'কম্পিউটার অ্যাপ্লিকেশন (Computer Application)', 'ভূগোল (Geography)',
        'পরিসংখ্যান (Statistics)', 'পুষ্টিবিজ্ঞান (Nutrition)', 'বাংলা (Bengali)',
        'ইংরেজি (English)', 'ইতিহাস (History)', 'রাষ্ট্রবিজ্ঞান (Political Science)',
        'দর্শন (Philosophy)', 'শিক্ষা বিজ্ঞান (Education)', 'অর্থনীতি (Economics)',
        'সংস্কৃত (Sanskrit)', 'সমাজবিদ্যা (Sociology)', 'মনোবিজ্ঞান (Psychology)',
        'সাংবাদিকতা ও গণমাধ্যম (Journalism & Mass Communication)',
        'পরিবেশবিদ্যা (Environmental Studies)', 'সঙ্গীত (Music)', 'চারুকলা (Visual Arts)',
        'হিসাবশাস্ত্র (Accountancy)', 'ব্যবসায় শিক্ষা (Business Studies)',
        'ব্যয় ও কর নির্ধারণ (Costing & Taxation)',
        'বাণিজ্যিক আইন ও অডিটের প্রাথমিক বিষয় (Commercial Law & Preliminaries of Auditing)'
      ];
      const items = Array.from(new Set(common.concat(advanced)));
      subjectSelect.innerHTML = '<option value="">বিষয় নির্বাচন করুন</option>' + items.map(function (x) {
        return '<option>' + x + '</option>';
      }).join('');
      showPrice();
    }

    async function loadBooks() {
      try {
        const r = await fetch('/api/books?ts=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) return;
        const a = await r.json();
        books = Array.isArray(a) ? a : [];
        showPrice();
      } catch (e) {
        // Offline or local file preview fallback
      }
    }

    if (classSelect && companySelect && typeSelect && subjectSelect) {
      [classSelect, companySelect, typeSelect, subjectSelect].forEach(function (el) {
        el.addEventListener('change', function () {
          showPrice();
          loadBooks();
        });
      });
      classSelect.addEventListener('change', updateSubjects);
      updateSubjects();
      loadBooks();
      window.addEventListener('focus', loadBooks);
      setInterval(loadBooks, 15000);
    }

    // ------------------------------------------
    // 5. RICH SOCIAL SHARE & QR CODE MODAL
    // ------------------------------------------
    const shareModal = document.getElementById('shareModal');
    const topbarShareBtn = document.getElementById('topbarShareBtn');
    const fabShareBtn = document.getElementById('fabShareBtn');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const qrCodeContainer = document.getElementById('qrCodeContainer');
    const shareWaBtn = document.getElementById('shareWaBtn');
    const shareFbBtn = document.getElementById('shareFbBtn');
    const shareTgBtn = document.getElementById('shareTgBtn');
    const shareXBtn = document.getElementById('shareXBtn');
    const shareSmsBtn = document.getElementById('shareSmsBtn');
    const shareEmailBtn = document.getElementById('shareEmailBtn');
    const shareNativeBtn = document.getElementById('shareNativeBtn');
    const toastNotify = document.getElementById('toastNotify');

    let qrCodeGenerated = false;

    function showToast(message) {
      if (!toastNotify) return;
      toastNotify.textContent = message;
      toastNotify.classList.add('show');
      setTimeout(function () {
        toastNotify.classList.remove('show');
      }, 3500);
    }

    function generateQrCode() {
      if (qrCodeGenerated || !qrCodeContainer || typeof QRCode === 'undefined') return;
      try {
        qrCodeContainer.innerHTML = '';
        new QRCode(qrCodeContainer, {
          text: window.location.href,
          width: 130,
          height: 130,
          colorDark: '#072c63',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.M
        });
        qrCodeGenerated = true;
      } catch (err) {
        console.warn('QR Code generation notice:', err);
      }
    }

    function openShareModal() {
      if (!shareModal) return;
      generateQrCode();
      shareModal.classList.add('active');
      shareModal.classList.add('open');
      if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeShareModal() {
      if (!shareModal) return;
      shareModal.classList.remove('active');
      shareModal.classList.remove('open');
    }

    if (topbarShareBtn) {
      topbarShareBtn.addEventListener('click', function (e) {
        e.preventDefault();
        openShareModal();
      });
    }

    if (fabShareBtn) {
      fabShareBtn.addEventListener('click', function (e) {
        e.preventDefault();
        openShareModal();
      });
    }

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeShareModal);
    }

    if (shareModal) {
      shareModal.addEventListener('click', function (e) {
        if (e.target === shareModal) {
          closeShareModal();
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (shareModal && (shareModal.classList.contains('active') || shareModal.classList.contains('open'))) {
          closeShareModal();
        } else if (navMenu && navMenu.classList.contains('open')) {
          closeMenu();
          if (mobileToggle) mobileToggle.focus();
        }
      }
    });

    const pageUrl = window.location.href;
    const invitationImage = 'ChatGPT Image Nov 20, 2026, 11_39_27 AM.png';
    const shareTitle = 'মঙ্গলা বুক স্টল — পাঠ্যপুস্তক ও সহায়িকা বইয়ের বিশ্বস্ত ঠিকানা';
    const shareText = '📚 মঙ্গলা বুক স্টলে আপনাকে আমন্ত্রণ!\nক্লাস ১–১২, উচ্চমাধ্যমিক, কলেজ ও প্রতিযোগিতামূলক পরীক্ষার বই বিশেষ ছাড়ে পাওয়া যায়।\nঠিকানা: বিজয়গঞ্জ বাজার, লক্ষ্মীকান্তপুর (ICICI BANK-এর নিচে)।\n\nওয়েবসাইট দেখুন: ' + pageUrl;

    let cachedInviteFile = null;
    function preloadInvitationCard() {
      if (cachedInviteFile) return;
      fetch(encodeURI(invitationImage), { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.blob() : null; })
        .then(function (blob) {
          if (blob) {
            cachedInviteFile = new File([blob], 'mangala-book-stall-invitation.png', { type: 'image/png' });
          }
        })
        .catch(function () {});
    }
    preloadInvitationCard();

    // ১. WhatsApp Direct Open
    if (shareWaBtn) {
      shareWaBtn.addEventListener('click', function () {
        const waUrl = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(shareTitle + '\n' + shareText);
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      });
    }

    // ২. Facebook Direct Open
    if (shareFbBtn) {
      shareFbBtn.addEventListener('click', function () {
        const fbUrl = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(pageUrl) + '&quote=' + encodeURIComponent(shareTitle);
        window.open(fbUrl, '_blank', 'noopener,noreferrer');
      });
    }

    // ৩. Telegram Direct Open
    if (shareTgBtn) {
      shareTgBtn.addEventListener('click', function () {
        const tgUrl = 'https://t.me/share/url?url=' + encodeURIComponent(pageUrl) + '&text=' + encodeURIComponent(shareTitle + '\n' + shareText);
        window.open(tgUrl, '_blank', 'noopener,noreferrer');
      });
    }

    // ৪. Twitter / X Direct Open
    if (shareXBtn) {
      shareXBtn.addEventListener('click', function () {
        const xUrl = 'https://twitter.com/intent/tweet?url=' + encodeURIComponent(pageUrl) + '&text=' + encodeURIComponent(shareTitle);
        window.open(xUrl, '_blank', 'noopener,noreferrer');
      });
    }

    // ৫. SMS Direct Open
    if (shareSmsBtn) {
      shareSmsBtn.addEventListener('click', function () {
        const smsUrl = 'sms:?body=' + encodeURIComponent(shareTitle + '\n' + pageUrl);
        window.location.href = smsUrl;
      });
    }

    // ৬. Email Direct Open
    if (shareEmailBtn) {
      shareEmailBtn.addEventListener('click', function () {
        const mailUrl = 'mailto:?subject=' + encodeURIComponent(shareTitle) + '&body=' + encodeURIComponent(shareText);
        window.location.href = mailUrl;
      });
    }

    // ৭. ইনভিটেশন কার্ড ছবি + লিংক একসাথে শেয়ার (Native Share with preloaded image)
    if (shareNativeBtn) {
      shareNativeBtn.addEventListener('click', function () {
        if (cachedInviteFile && navigator.share && navigator.canShare && navigator.canShare({ files: [cachedInviteFile] })) {
          navigator.share({
            title: shareTitle,
            text: shareText,
            files: [cachedInviteFile]
          }).catch(function () {});
        } else if (navigator.share) {
          navigator.share({
            title: shareTitle,
            text: shareText,
            url: pageUrl
          }).catch(function () {});
        } else {
          const waUrl = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(shareTitle + '\n' + shareText);
          window.open(waUrl, '_blank', 'noopener,noreferrer');
        }
      });
    }

    // ------------------------------------------
    // 6. ACTIVE SECTION TRACKING ON SCROLL
    // ------------------------------------------
    const sections = document.querySelectorAll('section[id]');
    function highlightNavOnScroll() {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;

      sections.forEach(function (current) {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 120;
        const sectionId = current.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLinks.forEach(function (link) {
            if (link.getAttribute('href') === '#' + sectionId) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    }

    window.addEventListener('scroll', highlightNavOnScroll, { passive: true });
  });
})();
