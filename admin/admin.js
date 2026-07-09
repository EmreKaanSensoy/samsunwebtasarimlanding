// --- HTML Escaping Helper to prevent XSS ---
function escapeHTML(str) {
  if (!str) return '';
  return str.toString()
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
}

// --- Seed Data Initialization (For local fallback storage) ---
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
    desc: "Ürünlerinizi tüm dünyaya satmanızı sağlayacak yüksek performanslı e-ticaret siteleri kuruyoruz. İster temel düzeyde B2C butik satış yapın, ister ERP ve muhasebe programlarıyla entegre geniş çaplı pazar yeri sistemleri kurun; tüm ödeme altyapıları (İyzico, Paytr, Banka Sanal Posları) entegre şekilde teslim ediyoruz.",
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

function initLocalStorage() {
  const cachedServices = localStorage.getItem('services');
  if (!cachedServices || JSON.parse(cachedServices).length < defaultServices.length) {
    localStorage.setItem('services', JSON.stringify(defaultServices));
  }
  if (!localStorage.getItem('projects')) {
    localStorage.setItem('projects', JSON.stringify(defaultProjects));
  }
  if (!localStorage.getItem('quotes')) {
    localStorage.setItem('quotes', JSON.stringify([]));
  }
}
initLocalStorage();

// --- Supabase Client Initialization ---
let db = null;
if (typeof CONFIG !== 'undefined' && CONFIG.ENV === 'production' && CONFIG.SUPABASE_URL && CONFIG.SUPABASE_KEY) {
  try {
    db = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
  } catch (e) {
    console.error("Supabase client failed to connect:", e);
  }
}

// --- Get Logged-in Admin Email ---
async function getAdminEmail() {
  let email = sessionStorage.getItem('adminEmail');
  if (!email && db) {
    try {
      const { data: { user }, error } = await db.auth.getUser();
      if (user && !error) {
        email = user.email;
        sessionStorage.setItem('adminEmail', email);
      }
    } catch (e) {
      console.warn("Failed to retrieve user email from Supabase:", e);
    }
  }
  return email;
}

// --- Dynamic Database Adaptors ---
async function fetchServices() {
  try {
    if (db) {
      const { data, error } = await db.from('services').select('id, name, desc:description, icon, features').order('id', { ascending: true });
      if (error) throw error;
      return data;
    }
  } catch (e) {
    console.warn("Supabase fetch services failed, fallback to local:", e);
  }
  return JSON.parse(localStorage.getItem('services') || '[]');
}

async function fetchProjects() {
  try {
    if (db) {
      const { data, error } = await db.from('projects').select('id, title, category, desc:description, bg_image').order('id', { ascending: true });
      if (error) throw error;
      return data;
    }
  } catch (e) {
    console.warn("Supabase fetch projects failed, fallback to local:", e);
  }
  return JSON.parse(localStorage.getItem('projects') || '[]');
}

async function fetchQuotes() {
  try {
    if (db) {
      const { data, error } = await db.from('quotes').select('*').order('id', { ascending: false });
      if (error) throw error;
      return data;
    }
  } catch (e) {
    console.warn("Supabase fetch quotes failed, fallback to local:", e);
  }
  return JSON.parse(localStorage.getItem('quotes') || '[]');
}

async function saveServiceItem(id, name, desc, icon, features) {
  try {
    if (db) {
      if (id) {
        const { error } = await db.from('services').update({ name, description: desc, icon, features }).eq('id', id);
        if (error) throw error;
      } else {
        const { error } = await db.from('services').insert([{ name, description: desc, icon, features }]);
        if (error) throw error;
      }
      return;
    }
  } catch (e) {
    console.warn("Supabase save service failed, saving local:", e);
  }

  // Local fallback
  let services = JSON.parse(localStorage.getItem('services') || '[]');
  if (id) {
    services = services.map(s => s.id === id ? { id, name, desc, icon, features } : s);
  } else {
    const nextId = services.length > 0 ? Math.max(...services.map(s => s.id)) + 1 : 1;
    services.push({ id: nextId, name, desc, icon, features });
  }
  localStorage.setItem('services', JSON.stringify(services));
}

async function deleteServiceItem(id) {
  try {
    if (db) {
      const { error } = await db.from('services').delete().eq('id', id);
      if (error) throw error;
      return;
    }
  } catch (e) {
    console.warn("Supabase delete service failed, using local:", e);
  }

  // Local fallback
  let services = JSON.parse(localStorage.getItem('services') || '[]');
  services = services.filter(s => s.id !== id);
  localStorage.setItem('services', JSON.stringify(services));
}

async function saveProjectItem(id, title, category, desc, bg_image) {
  try {
    if (db) {
      if (id) {
        const { error } = await db.from('projects').update({ title, category, description: desc, bg_image }).eq('id', id);
        if (error) throw error;
      } else {
        const { error } = await db.from('projects').insert([{ title, category, description: desc, bg_image }]);
        if (error) throw error;
      }
      return;
    }
  } catch (e) {
    console.warn("Supabase save project failed, saving local:", e);
  }

  // Local fallback
  let projects = JSON.parse(localStorage.getItem('projects') || '[]');
  if (id) {
    projects = projects.map(p => p.id === id ? { id, title, category, desc, bg_image } : p);
  } else {
    const nextId = projects.length > 0 ? Math.max(...projects.map(p => p.id)) + 1 : 1;
    projects.push({ id: nextId, title, category, desc, bg_image });
  }
  localStorage.setItem('projects', JSON.stringify(projects));
}

async function deleteProjectItem(id) {
  try {
    if (db) {
      const { error } = await db.from('projects').delete().eq('id', id);
      if (error) throw error;
      return;
    }
  } catch (e) {
    console.warn("Supabase delete project failed, using local:", e);
  }

  // Local fallback
  let projects = JSON.parse(localStorage.getItem('projects') || '[]');
  projects = projects.filter(p => p.id !== id);
  localStorage.setItem('projects', JSON.stringify(projects));
}

async function updateQuoteStatus(id, status) {
  try {
    if (db) {
      const { error } = await db.from('quotes').update({ status }).eq('id', id);
      if (error) throw error;
      return;
    }
  } catch (e) {
    console.warn("Supabase update quote status failed, using local:", e);
  }

  // Local fallback
  let quotes = JSON.parse(localStorage.getItem('quotes') || '[]');
  quotes = quotes.map(q => q.id === id ? { ...q, status } : q);
  localStorage.setItem('quotes', JSON.stringify(quotes));
}

async function deleteQuoteItem(id) {
  try {
    if (db) {
      const { error } = await db.from('quotes').delete().eq('id', id);
      if (error) throw error;
      return;
    }
  } catch (e) {
    console.warn("Supabase delete quote failed, using local:", e);
  }

  // Local fallback
  let quotes = JSON.parse(localStorage.getItem('quotes') || '[]');
  quotes = quotes.filter(q => q.id !== id);
  localStorage.setItem('quotes', JSON.stringify(quotes));
}

// --- Tab Switching Logic ---
async function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(section => {
    section.classList.remove('active');
  });
  document.querySelectorAll('.sidebar-item').forEach(btn => {
    btn.classList.remove('active');
  });

  document.getElementById(`tab-${tabId}`).classList.add('active');
  document.getElementById(`tabBtn-${tabId}`).classList.add('active');

  const title = document.getElementById('pageTitle');
  const subtitle = document.getElementById('pageSubtitle');
  const actions = document.getElementById('headerActions');
  actions.innerHTML = '';

  if (tabId === 'dashboard') {
    title.textContent = 'Kontrol Paneli';
    subtitle.textContent = 'Samsun Web Tasarım genel istatistikleri ve genel durumu.';
    await updateStats();
    await renderDashboardQuotes();
  } else if (tabId === 'services') {
    title.textContent = 'Hizmet Yönetimi';
    subtitle.textContent = 'Web sitesinde listelenen kurumsal hizmetlerinizin yönetimi.';
    actions.innerHTML = `<button class="btn btn-primary" onclick="openServiceModal()"><i class="fa-solid fa-plus"></i> Yeni Hizmet Ekle</button>`;
    await renderServices();
  } else if (tabId === 'projects') {
    title.textContent = 'Proje Yönetimi';
    subtitle.textContent = 'Yapılan çalışmaların ve referanslarınızın yönetimi.';
    actions.innerHTML = `<button class="btn btn-primary" onclick="openProjectModal()"><i class="fa-solid fa-plus"></i> Yeni Proje Ekle</button>`;
    await renderProjects();
  } else if (tabId === 'quotes') {
    title.textContent = 'Gelen Teklif Talepleri';
    subtitle.textContent = 'Müşterilerinizin iletişim formu üzerinden gönderdiği teklifler.';
    await renderQuotes();
  }
}

// --- Stats Widget Counter ---
async function updateStats() {
  const services = await fetchServices();
  const projects = await fetchProjects();
  const quotes = await fetchQuotes();

  document.getElementById('stat-services-count').textContent = services.length;
  document.getElementById('stat-projects-count').textContent = projects.length;
  document.getElementById('stat-quotes-count').textContent = quotes.length;
}

// --- Modal Helper Functions ---
function openModal(id) {
  document.getElementById(id).classList.add('active');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}

// --- Logout ---
function logout() {
  sessionStorage.removeItem('isAdmin');
  sessionStorage.removeItem('adminEmail');
  window.location.href = 'login.html';
}

// --- SERVICES RENDER & EDIT ---
async function renderServices() {
  const services = await fetchServices();
  const tbody = document.getElementById('services-table-body');
  tbody.innerHTML = '';

  if (services.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-secondary);">Kayıtlı hizmet bulunamadı.</td></tr>`;
    return;
  }

  services.forEach(service => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span style="font-size: 1.2rem; color: var(--accent-color);"><i class="${escapeHTML(service.icon)}"></i></span></td>
      <td><strong>${escapeHTML(service.name)}</strong></td>
      <td style="color: var(--text-secondary); max-width: 300px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHTML(service.desc)}</td>
      <td style="font-size: 0.85rem; color: var(--text-secondary);">${escapeHTML(service.features)}</td>
      <td>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="openServiceModal(${service.id})"><i class="fa-solid fa-pen"></i> Düzenle</button>
          <button class="btn btn-danger" style="padding: 6px 12px; font-size: 0.8rem;" onclick="deleteService(${service.id})"><i class="fa-solid fa-trash-can"></i> Sil</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function openServiceModal(id = null) {
  const form = document.getElementById('serviceForm');
  form.reset();
  document.getElementById('service-id').value = '';

  if (id !== null) {
    document.getElementById('serviceModalTitle').textContent = 'Hizmeti Düzenle';
    const services = await fetchServices();
    const service = services.find(s => s.id === id);
    if (service) {
      document.getElementById('service-id').value = service.id;
      document.getElementById('service-name').value = service.name;
      document.getElementById('service-desc').value = service.desc;
      document.getElementById('service-icon').value = service.icon;
      document.getElementById('service-features').value = service.features;
    }
  } else {
    document.getElementById('serviceModalTitle').textContent = 'Yeni Hizmet Ekle';
  }
  openModal('serviceModal');
}

document.getElementById('serviceForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const idVal = document.getElementById('service-id').value;
  const name = document.getElementById('service-name').value.trim();
  const desc = document.getElementById('service-desc').value.trim();
  const icon = document.getElementById('service-icon').value.trim();
  const features = document.getElementById('service-features').value.trim();

  const id = idVal !== '' ? parseInt(idVal) : null;
  await saveServiceItem(id, name, desc, icon, features);
  
  closeModal('serviceModal');
  await renderServices();
  await updateStats();
});

async function deleteService(id) {
  if (confirm('Bu hizmeti silmek istediğinizden emin misiniz?')) {
    await deleteServiceItem(id);
    await renderServices();
    await updateStats();
  }
}

// --- PROJECTS RENDER & EDIT ---
async function renderProjects() {
  const projects = await fetchProjects();
  const tbody = document.getElementById('projects-table-body');
  tbody.innerHTML = '';

  if (projects.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-secondary);">Kayıtlı proje bulunamadı.</td></tr>`;
    return;
  }

  projects.forEach(project => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escapeHTML(project.title)}</strong></td>
      <td><span class="badge badge-info">${escapeHTML(project.category)}</span></td>
      <td style="color: var(--text-secondary); max-width: 400px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHTML(project.desc)}</td>
      <td>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="openProjectModal(${project.id})"><i class="fa-solid fa-pen"></i> Düzenle</button>
          <button class="btn btn-danger" style="padding: 6px 12px; font-size: 0.8rem;" onclick="deleteProject(${project.id})"><i class="fa-solid fa-trash-can"></i> Sil</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function openProjectModal(id = null) {
  const form = document.getElementById('projectForm');
  form.reset();
  document.getElementById('project-id').value = '';
  document.getElementById('project-bg-image').value = '';

  if (id !== null) {
    document.getElementById('projectModalTitle').textContent = 'Projeyi Düzenle';
    const projects = await fetchProjects();
    const project = projects.find(p => p.id === id);
    if (project) {
      document.getElementById('project-id').value = project.id;
      document.getElementById('project-title').value = project.title;
      document.getElementById('project-category').value = project.category;
      document.getElementById('project-desc').value = project.desc;
      document.getElementById('project-bg-image').value = project.bg_image || '';
    }
  } else {
    document.getElementById('projectModalTitle').textContent = 'Yeni Proje Ekle';
  }
  openModal('projectModal');
}

document.getElementById('projectForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const idVal = document.getElementById('project-id').value;
  const title = document.getElementById('project-title').value.trim();
  const category = document.getElementById('project-category').value.trim();
  const desc = document.getElementById('project-desc').value.trim();
  const bg_image = document.getElementById('project-bg-image').value.trim();

  const id = idVal !== '' ? parseInt(idVal) : null;
  await saveProjectItem(id, title, category, desc, bg_image);

  closeModal('projectModal');
  await renderProjects();
  await updateStats();
});

async function deleteProject(id) {
  if (confirm('Bu projeyi silmek istediğinizden emin misiniz?')) {
    await deleteProjectItem(id);
    await renderProjects();
    await updateStats();
  }
}

// --- QUOTES RENDER & READ ---
let currentQuoteId = null;

async function renderQuotes() {
  const quotes = await fetchQuotes();
  const tbody = document.getElementById('quotes-table-body');
  tbody.innerHTML = '';

  if (quotes.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--text-secondary);">Gelen teklif talebi bulunamadı.</td></tr>`;
    return;
  }

  quotes.forEach(quote => {
    const badgeClass = quote.status === 'Yeni' ? 'badge-warning' : 'badge-success';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escapeHTML(quote.name)}</strong></td>
      <td>${escapeHTML(quote.email)}</td>
      <td><span class="badge badge-info">${escapeHTML(quote.service)}</span></td>
      <td>${escapeHTML(quote.date)}</td>
      <td><span class="badge ${badgeClass}">${escapeHTML(quote.status)}</span></td>
      <td>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="openQuoteModal(${quote.id})"><i class="fa-solid fa-envelope-open"></i> Oku / Cevapla</button>
          <button class="btn btn-danger" style="padding: 6px 12px; font-size: 0.8rem;" onclick="deleteQuote(${quote.id})"><i class="fa-solid fa-trash-can"></i> Sil</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function renderDashboardQuotes() {
  const quotes = await fetchQuotes();
  const tbody = document.getElementById('dashboard-quotes-table');
  tbody.innerHTML = '';

  if (quotes.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-secondary);">Gelen teklif talebi bulunamadı.</td></tr>`;
    return;
  }

  quotes.slice(0, 5).forEach(quote => {
    const badgeClass = quote.status === 'Yeni' ? 'badge-warning' : 'badge-success';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escapeHTML(quote.name)}</strong></td>
      <td><span class="badge badge-info">${escapeHTML(quote.service)}</span></td>
      <td>${escapeHTML(quote.date)}</td>
      <td><span class="badge ${badgeClass}">${escapeHTML(quote.status)}</span></td>
      <td>
        <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="openQuoteModal(${quote.id})"><i class="fa-solid fa-envelope-open"></i> Oku</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function openQuoteModal(id) {
  currentQuoteId = id;
  const quotes = await fetchQuotes();
  const quote = quotes.find(q => q.id === id);

  if (quote) {
    document.getElementById('quote-detail-name').textContent = quote.name;
    document.getElementById('quote-detail-email').textContent = quote.email;
    document.getElementById('quote-detail-service').textContent = quote.service;
    document.getElementById('quote-detail-message').textContent = quote.message;

    const template = `Merhaba Sayın ${quote.name},

Göndermiş olduğunuz "${quote.service}" talebi için teşekkür ederiz. Proje detaylarınızı inceledik. En kısa sürede tarafınıza kapsamlı bir teklif dosyası hazırlayıp sunmak isteriz. 

Görüşmek dileğiyle,
Samsun Web Tasarım Ajansı`;
    document.getElementById('quote-reply-text').value = template;

    if (quote.status === 'Yeni') {
      await updateQuoteStatus(quote.id, 'Okundu');
    }

    openModal('quoteModal');
  }
}

async function submitReply() {
  const replyText = document.getElementById('quote-reply-text').value;
  const quotes = await fetchQuotes();
  const quote = quotes.find(q => q.id === currentQuoteId);

  if (quote) {
    await updateQuoteStatus(quote.id, 'Cevaplandı');
    closeModal('quoteModal');

    const adminEmail = await getAdminEmail();
    console.log("Giriş yapan Admin E-postası:", adminEmail);
    let gmailUrl = '';
    
    if (adminEmail && adminEmail.includes('@')) {
      // Use authuser query parameter for Google Account switching
      gmailUrl = `https://mail.google.com/mail/?authuser=${encodeURIComponent(adminEmail)}&view=cm&fs=1&to=${encodeURIComponent(quote.email)}&su=${encodeURIComponent("Teklif Talebiniz Hakkında - Samsun Web Tasarım")}&body=${encodeURIComponent(replyText)}`;
    } else {
      // Fallback if no admin email exists (e.g. demo mode)
      gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(quote.email)}&su=${encodeURIComponent("Teklif Talebiniz Hakkında - Samsun Web Tasarım")}&body=${encodeURIComponent(replyText)}`;
    }
    
    console.log("Açılan Gmail Yönlendirme Linki:", gmailUrl);
    window.open(gmailUrl, '_blank');

    const currentTab = document.querySelector('.sidebar-item.active').id;
    if (currentTab.includes('dashboard')) {
      await switchTab('dashboard');
    } else {
      await switchTab('quotes');
    }
  }
}

async function deleteQuote(id) {
  if (confirm('Bu teklif talebini silmek istediğinizden emin misiniz?')) {
    await deleteQuoteItem(id);
    await renderQuotes();
    await updateStats();
  }
}

// Initial overview render
async function initializeDashboard() {
  await updateStats();
  await renderDashboardQuotes();
}
initializeDashboard();

// --- Force Clear Service Worker & Caches to Update App ---
async function resetAppCache() {
  const btn = document.querySelector('button[onclick="resetAppCache()"]');
  const oldHTML = btn.innerHTML;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Güncelleniyor...';
  btn.disabled = true;
  
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (let reg of registrations) {
        await reg.unregister();
      }
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      for (let key of keys) {
        await caches.delete(key);
      }
    }
    // Hard reload from server
    window.location.reload(true);
  } catch (e) {
    console.error("Cache reset failed:", e);
    btn.innerHTML = oldHTML;
    btn.disabled = false;
  }
}
