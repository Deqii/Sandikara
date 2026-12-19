import { config } from "../core/config.js";

const NAV_LINK_CLASSES = [
  "navbar__box-7",
  "navbar__box-8",
  "navbar__box-9",
  "navbar__box-10",
];

const FOOTER_LINK_CLASSES = {
  layanan: ["footer__text-9", "footer__text-10", "footer__text-11", "footer__text-12"],
  perusahaan: ["footer__text-14", "footer__text-15", "footer__text-16", "footer__text-17"],
};

const HTML_ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

const renderLinks = (items, classes, fallbackClass) =>
  items
    .map((item, index) => {
      const className = classes[index] || fallbackClass;
      return `<a class="${className}" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`;
    })
    .join("");

export function renderHeader() {
  const navLinks = renderLinks(config.navItems, NAV_LINK_CLASSES, "navbar__link");

  return `<div class="navbar__box-1">
  <div class="w">
    <div class="nb navbar__flex-2">
      <div class="navbar__flex-3">
        <a class="navbar__brand" href="${config.routes.home}">
          <img alt="Sandikara" class="brand-logo navbar__logo" height="44" src="/assets/brand/sandikara-logo.svg" width="156"/>
        </a>
      </div>
      <nav aria-label="Navigasi utama" class="navbar__flex-6" id="primary-nav">
        <i class="pill"></i>${navLinks}
      </nav>
      <a class="b navbar__box-11" data-modal="consult" href="#"><span class="lg">Jadwalkan konsultasi gratis</span><span class="sm">Jadwalkan</span><span class="navbar__flex-12"><svg aria-hidden="true" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" viewbox="0 0 24 24" width="16">
<path d="M5 12h14M13 6l6 6-6 6"></path></svg></span></a><button aria-controls="primary-nav" aria-expanded="false" aria-label="Buka menu" class="mn" type="button">
        <svg aria-hidden="true" fill="none" height="20" stroke="currentColor" stroke-linecap="round" stroke-width="2" viewbox="0 0 24 24" width="20">
          <path d="M4 8h16M4 16h16"></path>
        </svg>
      </button>
    </div>
  </div>
</div>`;
}

export function renderFooter() {
  const layananLinks = renderLinks(
    config.footerLinks.layanan,
    FOOTER_LINK_CLASSES.layanan,
    "footer__link"
  );
  const perusahaanLinks = renderLinks(
    config.footerLinks.perusahaan,
    FOOTER_LINK_CLASSES.perusahaan,
    "footer__link"
  );

  return `<footer class="footer__box-1">
  <div class="w footer__box-2">
    <div class="footer__grid-3 footer__grid">
      <div>
        <div class="footer__flex-4">
          <a class="footer__brand" href="${config.routes.home}">
            <img alt="Sandikara" class="brand-logo footer__logo" height="44" src="/assets/brand/sandikara-logo.svg" width="156"/>
          </a>
        </div>
        <p class="m footer__text-7">
          Software house Indonesia.<br/>Jam kerja:
          <span data-config="workingHours">[HARI KERJA]</span>, 09.00–17.00 WIB
        </p>
      </div>
      <div>
        <div class="footer__text-8">Layanan</div>
        ${layananLinks}
      </div>
      <div>
        <div class="footer__text-13">Perusahaan</div>
        ${perusahaanLinks}
      </div>
      <div>
        <div class="footer__text-18">Kontak</div>
        <a class="footer__text-19" data-config="email" href="#">[EMAIL]</a><a class="footer__text-20" data-config="whatsapp" href="#">[WHATSAPP]</a>
      </div>
    </div>
    <div class="footer__flex-21">
      © 2026 Sandikara<a data-modal="privacy" href="#">Kebijakan privasi</a>
    </div>
  </div>
  <div aria-hidden="true" class="footer__text-22 footer__wordmark">
    sandikara
  </div>
</footer>`;
}

export function renderOverlays() {
  return `<button aria-controls="chat" aria-expanded="false" aria-label="Chat dengan kami" class="b fab__box-1" id="fab" type="button">
  <span class="fab__face-wrap"><img alt="" class="fab__face" height="30" src="/assets/brand/sandikara-mascot.svg" width="30"/></span><span class="fab__label">Chat dengan kami</span>
</button>
<div aria-label="Asisten Sandikara" class="chat__box-1" hidden="" id="chat" role="dialog">
  <div class="chat__flex-2">
    <div class="chat__flex-3">
      <span class="chat__face-wrap"><img alt="" class="chat__face" height="36" src="/assets/brand/sandikara-mascot.svg" width="36"/></span>
      <div class="chat__box-5">
        <h3 class="chat__text-6">Asisten Sandikara</h3>
        <div class="m chat__text-7">Dijawab AI · tim membalas dalam 1 jam kerja</div>
      </div>
      <button aria-label="Tutup" class="c chat__box-8" id="chat-close" type="button">
        <svg aria-hidden="true" fill="none" height="16" stroke="#0B2239" stroke-width="2.5" viewbox="0 0 24 24" width="16">
          <path d="M5 5l14 14M19 5L5 19"></path>
        </svg>
      </button>
    </div>
    <div aria-live="polite" aria-relevant="additions text" class="chat__messages" id="chat-messages" role="log"></div>
    <div class="chat__box-18">
      <a class="chat__text-19" data-modal="consult" href="#" id="chat-consult">Langsung isi form</a>
      <form class="chat__form" id="chat-form">
        <input aria-label="Tulis pesan" autocomplete="off" class="chat__input" id="chat-input" name="message" placeholder="Tulis pesan..." type="text"/>
        <button aria-label="Kirim" class="b chat__box-22" type="submit">
          <svg aria-hidden="true" fill="none" height="18" stroke="#fff" stroke-width="2.5" viewbox="0 0 24 24" width="18">
            <path d="M5 12h14M13 6l6 6-6 6"></path>
          </svg>
        </button>
      </form>
      <div class="m chat__text-23">
        Percakapan dapat disimpan untuk menindaklanjuti permintaan Anda.
        <a data-modal="privacy" href="#">Kebijakan privasi</a>
      </div>
    </div>
  </div>
</div>
<div aria-hidden="true" aria-labelledby="consult-modal-title" aria-modal="true" class="modal" id="consult-modal" role="dialog">
  <div class="modal__backdrop" data-modal-backdrop></div>
  <div class="modal__dialog">
    <div class="modal__header">
      <h2 class="modal__title" id="consult-modal-title">Jadwalkan konsultasi gratis</h2>
      <button aria-label="Tutup" class="modal__close" data-modal-close type="button">
        <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-width="2.5" viewbox="0 0 24 24" width="16">
          <path d="M5 5l14 14M19 5L5 19"></path>
        </svg>
      </button>
    </div>
    <p class="modal__body">
      Ceritakan kebutuhan Anda. Kami membalas paling lambat 1 jam di jam kerja.
    </p>
    <form class="modal__form" id="consult-form" novalidate="">
      <div class="field">
        <label for="consult-name">Nama</label>
        <input aria-describedby="consult-name-error" autocomplete="name" data-autofocus="" id="consult-name" name="name" required="" type="text"/>
        <p class="form__error" id="consult-name-error" data-error-for="name"></p>
      </div>
      <div class="field">
        <label for="consult-contact">Email atau WhatsApp</label>
        <input aria-describedby="consult-contact-error" autocomplete="email" id="consult-contact" name="contact" required="" type="text"/>
        <p class="form__error" id="consult-contact-error" data-error-for="contact"></p>
      </div>
      <div class="field">
        <label for="consult-service">Jenis layanan</label>
        <select aria-describedby="consult-service-error" id="consult-service" name="service" required="">
          <option value="">Pilih layanan</option>
          <option value="Website">Website</option>
          <option value="Aplikasi web">Aplikasi web</option>
          <option value="Aplikasi mobile">Aplikasi mobile</option>
          <option value="Desain tampilan">Desain tampilan</option>
          <option value="API dan integrasi">API dan integrasi</option>
          <option value="Hosting dan perawatan">Hosting dan perawatan</option>
          <option value="Otomatisasi">Otomatisasi</option>
          <option value="Lainnya">Lainnya</option>
        </select>
        <p class="form__error" id="consult-service-error" data-error-for="service"></p>
      </div>
      <div class="field">
        <label for="consult-budget">Estimasi timeline atau budget <span class="field__optional">(opsional)</span></label>
        <input id="consult-budget" name="budget" type="text"/>
      </div>
      <div class="field">
        <label for="consult-summary">Ringkasan kebutuhan</label>
        <textarea aria-describedby="consult-summary-error" id="consult-summary" name="summary" required=""></textarea>
        <p class="form__error" id="consult-summary-error" data-error-for="summary"></p>
      </div>
      <div class="modal__footer">
        <button class="b" data-submit="" type="submit">Kirim permintaan</button>
      </div>
      <p aria-live="polite" class="form__status" data-form-status="" role="status"></p>
    </form>
    <div class="form__success" data-form-success="" hidden="">
      <h3>Permintaan terkirim</h3>
      <p data-success-message="">
        Terima kasih. Tim kami akan menghubungi Anda paling lambat 1 jam di jam kerja.
      </p>
      <button class="c" data-modal-close="" type="button">Tutup</button>
    </div>
  </div>
</div>
<div aria-hidden="true" aria-labelledby="privacy-modal-title" aria-modal="true" class="modal" id="privacy-modal" role="dialog">
  <div class="modal__backdrop" data-modal-backdrop></div>
  <div class="modal__dialog">
    <div class="modal__header">
      <h2 class="modal__title" id="privacy-modal-title">Kebijakan privasi</h2>
      <button aria-label="Tutup" class="modal__close" data-modal-close type="button">
        <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-width="2.5" viewbox="0 0 24 24" width="16">
          <path d="M5 5l14 14M19 5L5 19"></path>
        </svg>
      </button>
    </div>
    <div class="modal__body">
      <p>
        Sandikara menghargai privasi Anda. Kebijakan ini menjelaskan data apa yang kami kumpulkan saat Anda menggunakan situs dan layanan kami, serta bagaimana data tersebut digunakan.
      </p>
      <h3>Data yang kami kumpulkan</h3>
      <p>
        Saat Anda mengirim formulir konsultasi, kami menerima nama, kontak, jenis layanan, estimasi timeline atau budget, dan ringkasan kebutuhan yang Anda tuliskan.
      </p>
      <h3>Penggunaan data</h3>
      <p>
        Data digunakan hanya untuk menindaklanjuti permintaan konsultasi dan berkomunikasi mengenai proyek Anda. Kami tidak menjual atau membagikan data Anda kepada pihak ketiga untuk tujuan pemasaran.
      </p>
      <h3>Penyimpanan dan keamanan</h3>
      <p>
        Data disimpan secara terbatas dan hanya diakses oleh tim yang berkepentingan. Kami menjaga data dengan langkah keamanan yang wajar.
      </p>
      <h3>Hak Anda</h3>
      <p>
        Anda dapat meminta akses, koreksi, atau penghapusan data dengan menghubungi kami melalui kontak yang tercantum di bagian bawah halaman ini.
      </p>
    </div>
    <div class="modal__footer">
      <button class="c" data-modal-close="" type="button">Tutup</button>
    </div>
  </div>
</div>`;
}

export function initLayout(root = document) {
  const mount = (selector, markup) => {
    const target = root.querySelector(selector);
    if (target) target.innerHTML = markup;
  };

  mount("#site-header", renderHeader());
  mount("#site-footer", renderFooter());
  mount("#site-overlays", renderOverlays());
}
