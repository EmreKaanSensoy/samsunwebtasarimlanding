function escapeHTML(str) {
  if (!str) return '';
  return str.toString()
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
}
function getAssetPath(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const isSubpage = window.location.pathname.includes('/pages/') || window.location.pathname.includes('/admin/');
  if (isSubpage && path.startsWith('assets/')) {
    return '../' + path;
  }
  return path;
}
document.addEventListener('DOMContentLoaded', () => {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .then(reg => console.log('PWA Service Worker registered:', reg.scope))
        .catch(err => console.warn('PWA Service Worker registration failed:', err));
    });
  }
  const preloader = document.getElementById('preloader');
  const preloaderLogo = document.getElementById('preloaderLogo');
  const logoText = "samsunwebtasarım";
  logoText.split('').forEach((char, index) => {
    const span = document.createElement('span');
    span.textContent = char;
    if (index >= 6 && index < 9) { // indices for 'w','e','b'
      span.style.color = 'var(--accent-color)';
    }
    span.style.animationDelay = `${index * 0.08}s`;
    preloaderLogo.appendChild(span);
  });
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('fade-out');
      runCounters();
    }, 1600); // Allow animation to finish
  });
  setTimeout(() => {
    if (!preloader.classList.contains('fade-out')) {
      preloader.classList.add('fade-out');
      runCounters();
    }
  }, 4000);
  const cursorDot = document.getElementById('cursorDot');
  const cursorCircle = document.getElementById('cursorCircle');
  let mouseX = 0;
  let mouseY = 0;
  let circleX = 0;
  let circleY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
  });
  function animateCursor() {
    const ease = 0.15; // easing rate
    circleX += (mouseX - circleX) * ease;
    circleY += (mouseY - circleY) * ease;
    cursorCircle.style.left = `${circleX}px`;
    cursorCircle.style.top = `${circleY}px`;
    requestAnimationFrame(animateCursor);
  }
  requestAnimationFrame(animateCursor);
  const header = document.getElementById('mainHeader');
  const menuToggle = document.getElementById('menuToggle');
  const navLinksList = document.getElementById('navLinks');
  const navLinks = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    navLinksList.classList.toggle('active');
  });
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('active');
      navLinksList.classList.remove('active');
    });
  });
  const sections = document.querySelectorAll('section[id]');
  function scrollSpy() {
    let currentSec = 'home';
    const scrollPosition = window.scrollY + 120; // fixed header height offset
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        currentSec = section.getAttribute('id');
      }
    });
    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${currentSec}`) {
        link.classList.add('active');
      }
    });
  }
  window.addEventListener('scroll', scrollSpy);
  scrollSpy(); // Run initially to highlight the correct section
  const statNumbers = document.querySelectorAll('.stat-num');
  let started = false;
  function runCounters() {
    const statsSection = document.querySelector('.stats-section');
    if (!statsSection) return;
    const rect = statsSection.getBoundingClientRect();
    const inView = rect.top <= window.innerHeight && rect.bottom >= 0;
    if (inView && !started) {
      statNumbers.forEach(num => {
        const target = parseInt(num.getAttribute('data-target'));
        const duration = 2000; // 2 seconds
        const stepTime = Math.abs(Math.floor(duration / target));
        let current = 0;
        const increment = target > 100 ? Math.ceil(target / 100) : 1;
        const timer = setInterval(() => {
          current += increment;
          if (current >= target) {
            num.textContent = target + "+";
            clearInterval(timer);
          } else {
            num.textContent = current + "+";
          }
        }, stepTime * increment);
      });
      started = true;
    }
  }
  window.addEventListener('scroll', runCounters);
  const quoteForm = document.getElementById('quoteForm');
  const formSuccess = document.getElementById('formSuccess');
  let db = null;
  if (typeof CONFIG !== 'undefined' && CONFIG.ENV === 'production' && CONFIG.SUPABASE_URL && CONFIG.SUPABASE_KEY) {
    try {
      db = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
    } catch (e) {
      console.error("Supabase connection failed:", e);
    }
  }
  if (quoteForm) {
    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = quoteForm.querySelector('.form-submit-btn');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Gönderiliyor...';
      const nameVal = document.getElementById('name').value.trim();
      const emailVal = document.getElementById('email').value.trim();
      const serviceVal = document.getElementById('service').value;
      const messageVal = document.getElementById('message').value.trim();
      const now = new Date();
      const dateString = `${now.getDate().toString().padStart(2, '0')}.${(now.getMonth() + 1).toString().padStart(2, '0')}.${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      try {
        if (db) {
          const { error } = await db.from('quotes').insert([
            { name: nameVal, email: emailVal, service: serviceVal, message: messageVal, date: dateString, status: 'Yeni' }
          ]);
          if (error) throw error;
        } else {
          const quotes = JSON.parse(localStorage.getItem('quotes') || '[]');
          const nextId = quotes.length > 0 ? Math.max(...quotes.map(q => q.id)) + 1 : 1;
          quotes.push({
            id: nextId,
            name: nameVal,
            email: emailVal,
            service: serviceVal,
            message: messageVal,
            date: dateString,
            status: 'Yeni'
          });
          localStorage.setItem('quotes', JSON.stringify(quotes));
        }
        submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Tamamlandı';
        quoteForm.style.display = 'none';
        formSuccess.style.display = 'block';
      } catch (err) {
        console.error("Quote submit error:", err);
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Hata Oluştu';
      }
    });
  }
  const defaultServices = [
    {
      id: 1,
      name: "Kurumsal Web Tasarım & Yazılım",
      desc: "Şirketinizin dijital dünyadaki yüzünü en modern standartlarda tasarlıyoruz. Mobil uyumlu (responsive), son derece hızlı açılan ve kullanıcıların aradıkları bilgilere kolayca ulaşabileceği dinamik web siteleri geliştiriyoruz.",
      icon: "fa-solid fa-laptop-code",
      features: "Mobil ve Tablet Uyumlu, Modern UI/UX Tasarım, Hızlı Sunucu Altyapısı, Kolay Yönetim Paneli"
    },
    {
      id: 2,
      name: "E-Ticaret Sitesi Çözümleri",
      desc: "Ürünlerinizi tüm dünyaya satmanızı sağlayacak yüksek performanslı e-ticaret siteleri kuruyoruz. İster temel düzeyde butik satış yapın, ister ERP ve muhasebe programlarıyla entegre geniş çaplı pazar yeri sistemleri kurun; tüm ödeme altyapıları (İyzico, Paytr, Banka Sanal Posları) entegre şekilde teslim ediyoruz.",
      icon: "fa-solid fa-basket-shopping",
      features: "Güvenli Ödeme Sistemleri, Kargo Entegrasyonları, Stok & Sipariş Takibi, İndirim & Kupon Modülleri"
    },
    {
      id: 3,
      name: "Google Arama Motoru Optimizasyonu (SEO)",
      desc: "Yerel aramalarda (örneğin Samsun web tasarım) hedef kitlenizin sizi kolayca bulabilmesi için arama motoru optimizasyonu hizmetleriyle ilk sıraya çıkarıyoruz.",
      icon: "fa-solid fa-magnifying-glass-chart",
      features: "Yerel Google Harita Kaydı, Site İçi Teknik SEO Analizi, Hız ve Performans İyileştirmeleri, Aylık İlerleme Raporlama"
    },
    {
      id: 4,
      name: "Sosyal Medya & Grafik Tasarım",
      desc: "Markanızın kurumsal prestijini artıracak modern logolar, kataloglar, kurumsal kimlik çalışmaları ve sosyal medya hesaplarınız için profesyonel görsel tasarımlar hazırlıyoruz.",
      icon: "fa-solid fa-palette",
      features: "Kurumsal Kimlik & Logo Tasarımı, Sosyal Medya Şablon Tasarımları, Katalog & Broşür Çalışmaları, Banner ve Afiş Tasarımları"
    }
  ];
  const defaultProjects = [
    {
      id: 1,
      title: "Tekkeköy Belediyesi",
      category: "Web Tasarım & Portal",
      desc: "Kullanıcı dostu e-belediye portali, e-imza modülleri ve tüm tarayıcılarla uyumlu modern arayüz tasarımı.",
      bg_image: "assets/images/project_tekkekoy.png"
    },
    {
      id: 2,
      title: "Samsun Sanayi Ticaret",
      category: "E-Ticaret & B2B Portal",
      desc: "Muhasebe ve stok yönetim sistemleriyle tam entegre, binlerce ürünün yer aldığı B2B e-ticaret altyapısı.",
      bg_image: "assets/images/project_sanayi.png"
    },
    {
      id: 3,
      title: "Müsiad Samsun",
      category: "Kurumsal Web & Üye Modülü",
      desc: "Müsiad Samsun şubesi için üye veri tabanı, haber, duyuru ve etkinlik kayıt otomasyonu web uygulaması.",
      bg_image: "assets/images/project_musiad.png"
    }
  ];
  async function loadAllDynamicContent() {
    const cachedServices = localStorage.getItem('services');
    if (!cachedServices || JSON.parse(cachedServices).length < defaultServices.length) {
      localStorage.setItem('services', JSON.stringify(defaultServices));
    }
    if (!localStorage.getItem('projects')) {
      localStorage.setItem('projects', JSON.stringify(defaultProjects));
    }
    let services = [];
    let projects = [];
    try {
      if (db) {
        const { data, error } = await db.from('services').select('id, name, desc:description, icon, features').order('id', { ascending: true });
        if (error) throw error;
        services = data;
      } else {
        services = JSON.parse(localStorage.getItem('services') || '[]');
      }
    } catch (e) {
      console.warn("Supabase loaded fail, fallback to local services:", e);
      services = JSON.parse(localStorage.getItem('services') || '[]');
    }
    try {
      if (db) {
        const { data, error } = await db.from('projects').select('id, title, category, desc:description, bg_image').order('id', { ascending: true });
        if (error) throw error;
        projects = data;
      } else {
        projects = JSON.parse(localStorage.getItem('projects') || '[]');
      }
    } catch (e) {
      console.warn("Supabase loaded fail, fallback to local projects:", e);
      projects = JSON.parse(localStorage.getItem('projects') || '[]');
    }
    const servicesContainer = document.getElementById('dynamic-home-services-list');
    if (servicesContainer && services.length > 0) {
      servicesContainer.innerHTML = '';
      services.forEach(s => {
        const card = document.createElement('div');
        card.className = 'service-card';
        let featuresHTML = '';
        if (s.features) {
          featuresHTML = `<ul style="list-style: none; margin-top: 15px; display: flex; flex-direction: column; gap: 8px; font-size: 0.85rem; color: var(--text-secondary); text-align: left;">` +
            s.features.split(',').map(f => `<li><i class="fa-solid fa-check" style="color: var(--accent-color); margin-right: 6px;"></i> ${escapeHTML(f.trim())}</li>`).join('') +
            `</ul>`;
        }
        card.innerHTML = `
          <div class="service-icon"><i class="${escapeHTML(s.icon || 'fa-solid fa-laptop-code')}"></i></div>
          <h3 class="service-title">${escapeHTML(s.name)}</h3>
          <p class="service-desc">${escapeHTML(s.desc)}</p>
          ${featuresHTML}
        `;
        servicesContainer.appendChild(card);
      });
    }
    const projectsContainer = document.getElementById('dynamic-projects-list');
    if (projectsContainer && projects.length > 0) {
      projectsContainer.innerHTML = '';
      projects.forEach((p, index) => {
        const card = document.createElement('div');
        card.className = 'browser-mockup stagger-item';
        const bgIndex = (index % 3) + 1;
        const bgUrl = p.bg_image ? getAssetPath(p.bg_image) : '';
        const bgStyle = bgUrl ? `style="background-image: url('${escapeHTML(bgUrl)}');"` : '';
        const bgClass = bgUrl ? 'portfolio-visual' : `portfolio-visual mock-bg-${bgIndex}`;
        
        card.innerHTML = `
          <div class="browser-header">
            <span class="dot red"></span>
            <span class="dot yellow"></span>
            <span class="dot green"></span>
            <div class="browser-address-bar">samsunwebtasarim.com/${escapeHTML(p.title.toLowerCase().replace(/\s+/g, '-'))}</div>
          </div>
          <div class="browser-body">
            <div class="${bgClass}" ${bgStyle}></div>
            <div class="portfolio-bg"></div>
            <div class="portfolio-info">
              <span class="portfolio-tag">${escapeHTML(p.category)}</span>
              <h3 class="portfolio-title">${escapeHTML(p.title)}</h3>
              <p class="portfolio-desc">${escapeHTML(p.desc)}</p>
            </div>
          </div>
        `;
        projectsContainer.appendChild(card);
      });
    }

    // --- 8. Custom Cursor Hover Expansion ---
    const cursorCircle = document.getElementById('cursorCircle');
    const interactiveElements = document.querySelectorAll('a, button, .calc-option, .calc-checkbox-label, input, select, textarea');
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        if (cursorCircle) cursorCircle.classList.add('hover-active');
      });
      el.addEventListener('mouseleave', () => {
        if (cursorCircle) cursorCircle.classList.remove('hover-active');
      });
    });

    // --- 9. Intersection Observer Scroll Reveal ---
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });
    revealElements.forEach(el => {
      revealObserver.observe(el);
    });

    // --- 10. Interactive Budget & Timeline Estimator ---
    const calcOptions = document.querySelectorAll('.calc-option');
    const calcPagesInput = document.getElementById('calc-pages');
    const calcPagesVal = document.getElementById('calc-pages-val');
    const calcPagesGroup = document.getElementById('calc-pages-group');
    const calcAddons = document.querySelectorAll('.calc-addon');
    
    const resType = document.getElementById('calc-res-type');
    const resPages = document.getElementById('calc-res-pages');
    const resTime = document.getElementById('calc-res-time');
    const resPrice = document.getElementById('calc-res-price');
    const calcSubmitBtn = document.getElementById('calc-submit-btn');

    if (calcOptions.length > 0) {
      let activeType = 'web';
      let basePrice = 15000;
      let baseTime = 15;

      function updateCalculator() {
        if (activeType === 'seo' || activeType === 'social') {
          if (calcPagesGroup) calcPagesGroup.style.display = 'none';
        } else {
          if (calcPagesGroup) calcPagesGroup.style.display = 'block';
        }

        const pages = calcPagesInput ? parseInt(calcPagesInput.value) : 5;
        if (calcPagesVal) calcPagesVal.textContent = pages;
        if (resPages) resPages.textContent = (activeType === 'seo' || activeType === 'social') ? 'N/A' : `${pages} Sayfa`;

        let price = basePrice;
        let time = baseTime;

        if (activeType === 'web' && pages > 5) {
          price += (pages - 5) * 800;
          time += Math.ceil((pages - 5) * 0.5);
        } else if (activeType === 'ecommerce' && pages > 10) {
          price += (pages - 10) * 1200;
          time += Math.ceil((pages - 10) * 0.5);
        }

        calcAddons.forEach(addon => {
          if (addon.checked) {
            price += parseInt(addon.dataset.cost);
            time += parseInt(addon.dataset.time);
          }
        });

        if (resPrice) resPrice.textContent = price.toLocaleString('tr-TR') + ' TL';
        if (resTime) resTime.textContent = time + ' Gün';
      }

      calcOptions.forEach(opt => {
        opt.addEventListener('click', () => {
          calcOptions.forEach(o => {
            o.classList.remove('active');
            o.querySelector('i').style.color = 'var(--text-secondary)';
            o.querySelector('span').style.color = 'var(--text-secondary)';
            o.style.borderColor = 'rgba(255,255,255,0.05)';
            o.style.background = 'rgba(255,255,255,0.02)';
          });
          opt.classList.add('active');
          opt.querySelector('i').style.color = 'var(--accent-color)';
          opt.querySelector('span').style.color = 'var(--text-primary)';
          opt.style.borderColor = 'var(--accent-color)';
          opt.style.background = 'rgba(255, 87, 34, 0.05)';
          
          activeType = opt.dataset.value;
          basePrice = parseInt(opt.dataset.base);
          baseTime = parseInt(opt.dataset.time);
          
          if (resType) resType.textContent = opt.querySelector('span').textContent;
          updateCalculator();
        });
      });

      if (calcPagesInput) {
        calcPagesInput.addEventListener('input', updateCalculator);
      }
      calcAddons.forEach(addon => {
        addon.addEventListener('change', updateCalculator);
      });

      if (calcSubmitBtn) {
        calcSubmitBtn.addEventListener('click', () => {
          const serviceSelect = document.getElementById('service');
            if (activeType === 'web') serviceSelect.value = 'Kurumsal Web Tasarım';
            else if (activeType === 'ecommerce') serviceSelect.value = 'E-Ticaret Sitesi';
            else if (activeType === 'seo') serviceSelect.value = 'Arama Motoru Optimizasyonu (SEO)';
            else if (activeType === 'social') serviceSelect.value = 'Sosyal Medya Yönetimi';
            
            serviceSelect.dispatchEvent(new Event('change'));
          }

          const addonsList = [];
          calcAddons.forEach(addon => {
            if (addon.checked) {
              addonsList.push(addon.parentNode.textContent.trim());
            }
          });
          const addonsText = addonsList.length > 0 ? addonsList.join(', ') : 'Yok';
          const pagesText = (activeType === 'seo' || activeType === 'social') ? 'N/A' : (calcPagesInput ? calcPagesInput.value : '5');

          const messageTextarea = document.getElementById('message');
          if (messageTextarea) {
            messageTextarea.value = `Merhaba, bütçe hesaplayıcıyı kullanarak oluşturduğum ön teklif talebi:\n` +
              `- Hizmet: ${resType ? resType.textContent : ''}\n` +
              `- Sayfa Sayısı: ${pagesText}\n` +
              `- Seçilen Ek Özellikler: ${addonsText}\n` +
              `- Tahmini Bütçe: ${resPrice ? resPrice.textContent : ''}\n` +
              `- Tahmini Süre: ${resTime ? resTime.textContent : ''}\n` +
              `Konu hakkında detaylı bilgi almak istiyorum.`;
            messageTextarea.dispatchEvent(new Event('input'));
          }

          const contactSection = document.getElementById('contact');
          if (contactSection) {
            contactSection.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => {
              const nameInput = document.getElementById('name');
              if (nameInput) nameInput.focus();
            }, 800);
          }
        });
      }
    }
  }
  loadAllDynamicContent();
});
