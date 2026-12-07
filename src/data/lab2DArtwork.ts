/**
 * Bespoke, high-craft 16:9 layered SVG illustrations for the 8 Lab 2D/3D environments
 * not covered by the 22 local generated JPG assets, ensuring EVERY ONE of the 30
 * Cambridge Lab environments has a 100% unique, level-appropriate, offline-ready visual.
 */

function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const BESPOKE_LAB_ARTWORKS = {
  // 03. My Bedroom (Starters – Pre A1)
  myBedroom: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="wall3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFF7ED"/>
          <stop offset="100%" stop-color="#FFEDD5"/>
        </linearGradient>
        <linearGradient id="floor3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#D9A066"/>
          <stop offset="100%" stop-color="#B87A44"/>
        </linearGradient>
        <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7DD3FC"/>
          <stop offset="100%" stop-color="#E0F2FE"/>
        </linearGradient>
      </defs>
      <rect width="960" height="350" fill="url(#wall3)"/>
      <rect y="350" width="960" height="190" fill="url(#floor3)"/>
      <rect y="344" width="960" height="14" fill="#FDE68A"/>
      <!-- Sunlit Window -->
      <rect x="64" y="64" width="210" height="190" rx="12" fill="url(#sky3)" stroke="#92400E" stroke-width="10"/>
      <circle cx="122" cy="118" r="24" fill="#FDE047"/>
      <ellipse cx="205" cy="126" rx="34" ry="16" fill="#FFFFFF" opacity="0.9"/>
      <line x1="169" y1="64" x2="169" y2="254" stroke="#92400E" stroke-width="7"/>
      <line x1="64" y1="160" x2="274" y2="160" stroke="#92400E" stroke-width="7"/>
      <!-- Curtains -->
      <path d="M52 56 Q88 155 68 278 L42 278 L42 56 Z" fill="#FB923C"/>
      <path d="M286 56 Q250 155 270 278 L296 278 L296 56 Z" fill="#FB923C"/>
      <!-- Cozy Rug -->
      <ellipse cx="490" cy="458" rx="235" ry="52" fill="#38BDF8" opacity="0.88"/>
      <ellipse cx="490" cy="458" rx="195" ry="38" fill="#BAE6FD" opacity="0.72"/>
      <!-- Kids Bed -->
      <rect x="175" y="252" width="320" height="145" rx="18" fill="#B45309"/>
      <rect x="192" y="274" width="286" height="92" rx="14" fill="#FEF3C7"/>
      <rect x="275" y="274" width="205" height="96" rx="14" fill="#3B82F6"/>
      <rect x="204" y="282" width="76" height="46" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="3"/>
      <circle cx="350" cy="316" r="14" fill="#FDE047"/>
      <circle cx="412" cy="330" r="10" fill="#93C5FD"/>
      <rect x="188" y="388" width="18" height="34" rx="4" fill="#78350F"/>
      <rect x="466" y="388" width="18" height="34" rx="4" fill="#78350F"/>
      <!-- Bedside Nightstand & Glowing Lamp -->
      <rect x="520" y="302" width="90" height="98" rx="8" fill="#9A5B2F"/>
      <rect x="530" y="316" width="70" height="28" rx="4" fill="#B87341"/>
      <circle cx="565" cy="330" r="4" fill="#FDE68A"/>
      <rect x="559" y="264" width="12" height="38" fill="#D97706"/>
      <polygon points="534,268 596,268 584,224 546,224" fill="#FEF08A" stroke="#F59E0B" stroke-width="4"/>
      <circle cx="565" cy="248" r="44" fill="#FDE047" opacity="0.24"/>
      <!-- Study Desk, Books & Toy Box -->
      <rect x="650" y="268" width="215" height="18" rx="6" fill="#92400E"/>
      <rect x="668" y="286" width="16" height="114" fill="#78350F"/>
      <rect x="832" y="286" width="16" height="114" fill="#78350F"/>
      <rect x="684" y="220" width="24" height="48" rx="3" fill="#EF4444"/>
      <rect x="710" y="228" width="22" height="40" rx="3" fill="#10B981"/>
      <rect x="734" y="216" width="24" height="52" rx="3" fill="#2563EB"/>
      <rect x="780" y="252" width="62" height="16" rx="3" fill="#F59E0B"/>
      <!-- Toy Box -->
      <rect x="688" y="396" width="132" height="74" rx="10" fill="#10B981" stroke="#047857" stroke-width="4"/>
      <circle cx="728" cy="390" r="18" fill="#F97316"/>
      <rect x="760" y="370" width="32" height="32" rx="6" fill="#FACC15"/>
      <!-- Wall Poster & Star Garland -->
      <rect x="348" y="92" width="128" height="94" rx="10" fill="#1E3A8A" stroke="#F59E0B" stroke-width="6"/>
      <circle cx="388" cy="132" r="18" fill="#38BDF8"/>
      <circle cx="436" cy="150" r="10" fill="#FDE047"/>
      <circle cx="418" cy="116" r="5" fill="#FFFFFF"/>
    </svg>
  `),

  // 04. Toy Shop (Starters – Pre A1)
  toyShop: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="wall4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FEFCE8"/>
          <stop offset="100%" stop-color="#FEF3C7"/>
        </linearGradient>
      </defs>
      <rect width="960" height="360" fill="url(#wall4)"/>
      <rect y="360" width="960" height="180" fill="#FDE68A"/>
      <!-- Striped Shop Awning Banner -->
      <g>
        <rect x="0" y="0" width="120" height="68" fill="#EF4444"/>
        <rect x="120" y="0" width="120" height="68" fill="#FFFFFF"/>
        <rect x="240" y="0" width="120" height="68" fill="#EF4444"/>
        <rect x="360" y="0" width="120" height="68" fill="#FFFFFF"/>
        <rect x="480" y="0" width="120" height="68" fill="#EF4444"/>
        <rect x="600" y="0" width="120" height="68" fill="#FFFFFF"/>
        <rect x="720" y="0" width="120" height="68" fill="#EF4444"/>
        <rect x="840" y="0" width="120" height="68" fill="#FFFFFF"/>
      </g>
      <!-- Left Wooden Toy Shelf -->
      <rect x="68" y="106" width="280" height="254" rx="12" fill="#B45309"/>
      <rect x="84" y="122" width="248" height="68" rx="6" fill="#FFFBEB"/>
      <rect x="84" y="202" width="248" height="68" rx="6" fill="#FFFBEB"/>
      <rect x="84" y="282" width="248" height="64" rx="6" fill="#FFFBEB"/>
      <!-- Teddy Bear on Top Shelf -->
      <circle cx="136" cy="148" r="18" fill="#B45309"/>
      <circle cx="122" cy="134" r="7" fill="#B45309"/>
      <circle cx="150" cy="134" r="7" fill="#B45309"/>
      <ellipse cx="136" cy="176" rx="20" ry="16" fill="#D97706"/>
      <!-- Toy Robot on Top Shelf -->
      <rect x="210" y="140" width="38" height="32" rx="6" fill="#3B82F6"/>
      <rect x="218" y="172" width="22" height="18" fill="#1D4ED8"/>
      <circle cx="222" cy="154" r="4" fill="#FDE047"/>
      <circle cx="236" cy="154" r="4" fill="#FDE047"/>
      <!-- Toy Train on Middle Shelf -->
      <rect x="108" y="232" width="76" height="32" rx="6" fill="#10B981"/>
      <rect x="192" y="242" width="54" height="22" rx="4" fill="#F59E0B"/>
      <circle cx="126" cy="266" r="9" fill="#1E293B"/>
      <circle cx="166" cy="266" r="9" fill="#1E293B"/>
      <circle cx="218" cy="266" r="9" fill="#1E293B"/>
      <!-- Colorful Balls on Bottom Shelf -->
      <circle cx="128" cy="322" r="20" fill="#EF4444"/>
      <circle cx="182" cy="322" r="20" fill="#2563EB"/>
      <circle cx="236" cy="322" r="20" fill="#10B981"/>
      <circle cx="290" cy="322" r="20" fill="#A855F7"/>
      <!-- Center Display Showcase & Checkout Counter -->
      <rect x="410" y="256" width="330" height="148" rx="16" fill="#0EA5E9"/>
      <rect x="424" y="270" width="302" height="54" rx="10" fill="#E0F2FE"/>
      <rect x="448" y="220" width="66" height="36" rx="8" fill="#F97316"/>
      <rect x="536" y="210" width="54" height="46" rx="8" fill="#1E293B"/>
      <rect x="544" y="218" width="38" height="18" rx="3" fill="#34D399"/>
      <!-- Right Plush & Kite Display -->
      <rect x="782" y="132" width="128" height="248" rx="12" fill="#EC4899" opacity="0.2" stroke="#EC4899" stroke-width="5"/>
      <polygon points="846,162 884,210 846,258 808,210" fill="#FACC15" stroke="#EA580C" stroke-width="4"/>
      <circle cx="846" cy="316" r="32" fill="#A855F7"/>
      <circle cx="846" cy="316" r="14" fill="#FDE047"/>
      <!-- Warm Hanging Lamps -->
      <line x1="480" y1="68" x2="480" y2="128" stroke="#78350F" stroke-width="4"/>
      <path d="M446 154 Q480 112 514 154 Z" fill="#F59E0B"/>
      <circle cx="480" cy="162" r="32" fill="#FDE047" opacity="0.28"/>
      <line x1="680" y1="68" x2="680" y2="128" stroke="#78350F" stroke-width="4"/>
      <path d="M646 154 Q680 112 714 154 Z" fill="#F59E0B"/>
      <circle cx="680" cy="162" r="32" fill="#FDE047" opacity="0.28"/>
    </svg>
  `),

  // 09. Food and Drinks (Movers – A1)
  foodAndDrinks: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="bg9" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFBEB"/>
          <stop offset="100%" stop-color="#FEF3C7"/>
        </linearGradient>
      </defs>
      <rect width="960" height="350" fill="url(#bg9)"/>
      <rect y="350" width="960" height="190" fill="#E7D3B3"/>
      <!-- Cafe Chalkboard Menu -->
      <rect x="290" y="54" width="380" height="156" rx="14" fill="#1E293B" stroke="#92400E" stroke-width="10"/>
      <rect x="322" y="88" width="120" height="12" rx="6" fill="#FDE047"/>
      <rect x="322" y="116" width="150" height="10" rx="5" fill="#94A3B8"/>
      <rect x="322" y="140" width="136" height="10" rx="5" fill="#94A3B8"/>
      <rect x="510" y="88" width="120" height="12" rx="6" fill="#34D399"/>
      <rect x="510" y="116" width="128" height="10" rx="5" fill="#94A3B8"/>
      <rect x="510" y="140" width="110" height="10" rx="5" fill="#94A3B8"/>
      <!-- Serving Counter & Glass Pastry Display -->
      <rect x="90" y="246" width="780" height="136" rx="14" fill="#0F766E"/>
      <rect x="76" y="236" width="808" height="22" rx="8" fill="#F59E0B"/>
      <!-- Glass Dome with Pastries -->
      <rect x="148" y="156" width="210" height="80" rx="14" fill="#E0F2FE" opacity="0.72" stroke="#0284C7" stroke-width="4"/>
      <ellipse cx="204" cy="214" rx="34" ry="18" fill="#D97706"/>
      <ellipse cx="292" cy="214" rx="36" ry="20" fill="#EA580C"/>
      <!-- Fresh Juice Dispenser & Fruit Bowl -->
      <rect x="424" y="160" width="54" height="76" rx="10" fill="#F97316" stroke="#EA580C" stroke-width="4"/>
      <rect x="494" y="160" width="54" height="76" rx="10" fill="#22C55E" stroke="#15803D" stroke-width="4"/>
      <path d="M620 236 Q675 186 730 236 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="4"/>
      <circle cx="652" cy="204" r="18" fill="#EF4444"/>
      <circle cx="688" cy="198" r="18" fill="#FACC15"/>
      <circle cx="712" cy="212" r="16" fill="#22C55E"/>
      <!-- Foreground Wooden Cafe Table with Meal Tray -->
      <rect x="260" y="408" width="440" height="26" rx="10" fill="#92400E"/>
      <rect x="305" y="434" width="22" height="106" fill="#78350F"/>
      <rect x="633" y="434" width="22" height="106" fill="#78350F"/>
      <circle cx="404" cy="396" r="36" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="4"/>
      <circle cx="404" cy="396" r="24" fill="#16A34A"/>
      <rect x="494" y="366" width="34" height="42" rx="6" fill="#38BDF8"/>
      <rect x="560" y="382" width="84" height="26" rx="8" fill="#F59E0B"/>
    </svg>
  `),

  // 10. Daily Routines (Movers – A1)
  dailyRoutines: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="bg10" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#EFF6FF"/>
          <stop offset="100%" stop-color="#DBEAFE"/>
        </linearGradient>
      </defs>
      <rect width="960" height="352" fill="url(#bg10)"/>
      <rect y="352" width="960" height="188" fill="#C89B6E"/>
      <!-- Big Morning Wall Clock -->
      <circle cx="480" cy="132" r="76" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="12"/>
      <line x1="480" y1="132" x2="480" y2="82" stroke="#0F172A" stroke-width="7" stroke-linecap="round"/>
      <line x1="480" y1="132" x2="522" y2="146" stroke="#EF4444" stroke-width="6" stroke-linecap="round"/>
      <circle cx="480" cy="132" r="8" fill="#1D4ED8"/>
      <!-- Morning Window with Sunrise -->
      <rect x="74" y="72" width="210" height="186" rx="12" fill="#BAE6FD" stroke="#1E40AF" stroke-width="8"/>
      <circle cx="179" cy="214" r="44" fill="#FDE047"/>
      <rect x="74" y="214" width="210" height="44" fill="#34D399"/>
      <!-- Weekly Routine Board -->
      <rect x="660" y="76" width="224" height="170" rx="12" fill="#FFFFFF" stroke="#0284C7" stroke-width="6"/>
      <rect x="684" y="102" width="176" height="22" rx="6" fill="#0284C7"/>
      <rect x="684" y="138" width="120" height="14" rx="5" fill="#93C5FD"/>
      <rect x="684" y="164" width="152" height="14" rx="5" fill="#6EE7B7"/>
      <rect x="684" y="190" width="134" height="14" rx="5" fill="#FDE68A"/>
      <!-- Study Desk, Lamp, Alarm Clock & Backpack -->
      <rect x="275" y="286" width="410" height="22" rx="8" fill="#92400E"/>
      <rect x="298" y="308" width="20" height="118" fill="#78350F"/>
      <rect x="642" y="308" width="20" height="118" fill="#78350F"/>
      <!-- Desk Lamp -->
      <rect x="330" y="220" width="12" height="66" fill="#475569"/>
      <polygon points="310,224 374,224 360,192 324,192" fill="#F59E0B"/>
      <circle cx="342" cy="236" r="34" fill="#FDE047" opacity="0.26"/>
      <!-- Books & Timetable -->
      <rect x="430" y="258" width="108" height="28" rx="4" fill="#2563EB"/>
      <rect x="444" y="242" width="84" height="16" rx="4" fill="#10B981"/>
      <!-- School Backpack -->
      <rect x="716" y="324" width="112" height="122" rx="22" fill="#EA580C"/>
      <rect x="734" y="380" width="76" height="44" rx="10" fill="#FB923C"/>
      <rect x="752" y="304" width="40" height="24" rx="10" fill="none" stroke="#9A3412" stroke-width="8"/>
    </svg>
  `),

  // 16. Shopping Mall (KET – A2)
  shoppingMall: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="atrium16" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E0F2FE"/>
          <stop offset="100%" stop-color="#F8FAFC"/>
        </linearGradient>
      </defs>
      <rect width="960" height="360" fill="url(#atrium16)"/>
      <rect y="360" width="960" height="180" fill="#E2E8F0"/>
      <!-- Glass Skylight Arch -->
      <path d="M120 0 Q480 120 840 0" fill="none" stroke="#94A3B8" stroke-width="8"/>
      <line x1="280" y1="0" x2="280" y2="54" stroke="#94A3B8" stroke-width="4"/>
      <line x1="480" y1="0" x2="480" y2="60" stroke="#94A3B8" stroke-width="4"/>
      <line x1="680" y1="0" x2="680" y2="54" stroke="#94A3B8" stroke-width="4"/>
      <!-- Upper Gallery Balcony -->
      <rect x="0" y="136" width="960" height="22" fill="#334155"/>
      <rect x="0" y="102" width="960" height="34" fill="#BAE6FD" opacity="0.45"/>
      <!-- Left Boutique Storefront -->
      <rect x="52" y="182" width="278" height="196" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="4"/>
      <rect x="52" y="182" width="278" height="38" rx="8" fill="#0D9488"/>
      <rect x="92" y="256" width="54" height="86" rx="10" fill="#F43F5E"/>
      <rect x="168" y="256" width="54" height="86" rx="10" fill="#3B82F6"/>
      <rect x="244" y="268" width="54" height="74" rx="10" fill="#F59E0B"/>
      <!-- Center Escalator & Fountain -->
      <polygon points="390,376 510,158 564,158 446,376" fill="#64748B"/>
      <polygon points="402,376 520,158 552,158 434,376" fill="#CBD5E1"/>
      <!-- Right Electronics & Cashier Storefront -->
      <rect x="616" y="182" width="292" height="196" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="4"/>
      <rect x="616" y="182" width="292" height="38" rx="8" fill="#1D4ED8"/>
      <rect x="652" y="254" width="110" height="64" rx="8" fill="#0F172A"/>
      <rect x="662" y="264" width="90" height="44" rx="4" fill="#38BDF8"/>
      <rect x="794" y="290" width="90" height="86" rx="8" fill="#475569"/>
      <!-- Floor Planters & Shopping Bags -->
      <rect x="330" y="410" width="110" height="58" rx="12" fill="#0F766E"/>
      <circle cx="385" cy="390" r="32" fill="#22C55E"/>
      <rect x="530" y="408" width="56" height="66" rx="8" fill="#EC4899"/>
      <rect x="598" y="418" width="50" height="56" rx="8" fill="#F59E0B"/>
    </svg>
  `),

  // 17. Public Transport (KET – A2)
  publicTransport: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="sky17" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38BDF8"/>
          <stop offset="100%" stop-color="#E0F2FE"/>
        </linearGradient>
      </defs>
      <rect width="960" height="320" fill="url(#sky17)"/>
      <rect y="320" width="960" height="90" fill="#CBD5E1"/>
      <rect y="410" width="960" height="130" fill="#475569"/>
      <!-- City Skyline -->
      <rect x="44" y="140" width="94" height="180" fill="#94A3B8"/>
      <rect x="160" y="102" width="110" height="218" fill="#64748B"/>
      <rect x="710" y="118" width="116" height="202" fill="#64748B"/>
      <rect x="844" y="156" width="84" height="164" fill="#94A3B8"/>
      <!-- Modern Station Canopy & Route Board -->
      <rect x="280" y="138" width="420" height="24" rx="8" fill="#0F172A"/>
      <rect x="320" y="162" width="16" height="158" fill="#334155"/>
      <rect x="644" y="162" width="16" height="158" fill="#334155"/>
      <rect x="366" y="176" width="248" height="84" rx="10" fill="#0F172A" stroke="#38BDF8" stroke-width="4"/>
      <rect x="386" y="196" width="144" height="14" rx="4" fill="#34D399"/>
      <rect x="386" y="222" width="184" height="12" rx="4" fill="#FDE047"/>
      <!-- Ticket Machine -->
      <rect x="128" y="214" width="84" height="132" rx="10" fill="#1D4ED8"/>
      <rect x="142" y="232" width="56" height="44" rx="6" fill="#BAE6FD"/>
      <rect x="148" y="294" width="44" height="14" rx="4" fill="#FDE047"/>
      <!-- Modern City Electric Bus -->
      <rect x="312" y="276" width="430" height="136" rx="22" fill="#0284C7"/>
      <rect x="336" y="298" width="92" height="54" rx="8" fill="#E0F2FE"/>
      <rect x="442" y="298" width="92" height="54" rx="8" fill="#E0F2FE"/>
      <rect x="548" y="298" width="92" height="54" rx="8" fill="#E0F2FE"/>
      <rect x="654" y="298" width="66" height="54" rx="8" fill="#E0F2FE"/>
      <rect x="312" y="366" width="430" height="16" fill="#FACC15"/>
      <circle cx="404" cy="414" r="32" fill="#0F172A"/>
      <circle cx="404" cy="414" r="14" fill="#CBD5E1"/>
      <circle cx="654" cy="414" r="32" fill="#0F172A"/>
      <circle cx="654" cy="414" r="14" fill="#CBD5E1"/>
      <!-- Road Lane Dashes -->
      <rect x="60" y="472" width="110" height="12" rx="6" fill="#FDE047"/>
      <rect x="260" y="472" width="110" height="12" rx="6" fill="#FDE047"/>
      <rect x="460" y="472" width="110" height="12" rx="6" fill="#FDE047"/>
      <rect x="660" y="472" width="110" height="12" rx="6" fill="#FDE047"/>
    </svg>
  `),

  // 18. At the Hotel (KET – A2)
  hotelLobby: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="wall18" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F8F4EE"/>
          <stop offset="100%" stop-color="#E7DDD0"/>
        </linearGradient>
      </defs>
      <rect width="960" height="356" fill="url(#wall18)"/>
      <rect y="356" width="960" height="184" fill="#D6C7B2"/>
      <!-- Marble Wall Accent & Chandelier -->
      <rect x="260" y="72" width="440" height="190" rx="8" fill="#1E293B"/>
      <rect x="282" y="92" width="396" height="150" rx="6" fill="#334155"/>
      <!-- Warm Brass Pendant Lights -->
      <line x1="360" y1="0" x2="360" y2="112" stroke="#D97706" stroke-width="4"/>
      <circle cx="360" cy="126" r="22" fill="#FEF08A"/>
      <circle cx="360" cy="126" r="46" fill="#FDE047" opacity="0.22"/>
      <line x1="480" y1="0" x2="480" y2="96" stroke="#D97706" stroke-width="4"/>
      <circle cx="480" cy="110" r="26" fill="#FEF08A"/>
      <circle cx="480" cy="110" r="54" fill="#FDE047" opacity="0.24"/>
      <line x1="600" y1="0" x2="600" y2="112" stroke="#D97706" stroke-width="4"/>
      <circle cx="600" cy="126" r="22" fill="#FEF08A"/>
      <circle cx="600" cy="126" r="46" fill="#FDE047" opacity="0.22"/>
      <!-- Reception Desk -->
      <rect x="210" y="274" width="540" height="114" rx="14" fill="#78350F"/>
      <rect x="196" y="262" width="568" height="22" rx="8" fill="#F8FAFC"/>
      <rect x="330" y="216" width="84" height="46" rx="6" fill="#0F172A"/>
      <circle cx="578" cy="252" r="14" fill="#F59E0B"/>
      <!-- Elevator & Suite Doors -->
      <rect x="52" y="138" width="118" height="224" rx="8" fill="#94A3B8" stroke="#475569" stroke-width="6"/>
      <line x1="111" y1="138" x2="111" y2="362" stroke="#334155" stroke-width="4"/>
      <rect x="792" y="138" width="118" height="224" rx="8" fill="#92400E" stroke="#78350F" stroke-width="6"/>
      <circle cx="884" cy="258" r="7" fill="#F59E0B"/>
      <!-- Luggage Trolley & Lounge Chair -->
      <rect x="118" y="388" width="130" height="18" rx="6" fill="#D97706"/>
      <rect x="142" y="318" width="48" height="70" rx="8" fill="#0284C7"/>
      <rect x="196" y="340" width="38" height="48" rx="8" fill="#DC2626"/>
      <rect x="698" y="386" width="166" height="84" rx="16" fill="#0F766E"/>
    </svg>
  `),

  // 30. Global Challenges (CAE – C1)
  globalChallenges: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="bg30" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0F172A"/>
          <stop offset="100%" stop-color="#1E293B"/>
        </linearGradient>
        <radialGradient id="globe30" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#0F172A" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="960" height="360" fill="url(#bg30)"/>
      <rect y="360" width="960" height="180" fill="#334155"/>
      <!-- Large Situation-Room Display Screen -->
      <rect x="130" y="42" width="700" height="248" rx="14" fill="#0B1324" stroke="#475569" stroke-width="8"/>
      <circle cx="480" cy="166" r="108" fill="url(#globe30)"/>
      <circle cx="480" cy="166" r="74" fill="none" stroke="#38BDF8" stroke-width="3" opacity="0.8"/>
      <ellipse cx="480" cy="166" rx="74" ry="32" fill="none" stroke="#38BDF8" stroke-width="2" opacity="0.65"/>
      <ellipse cx="480" cy="166" rx="34" ry="74" fill="none" stroke="#38BDF8" stroke-width="2" opacity="0.65"/>
      <!-- Side Policy Telemetry Charts -->
      <rect x="168" y="88" width="150" height="156" rx="8" fill="#1E293B"/>
      <rect x="188" y="190" width="22" height="36" fill="#34D399"/>
      <rect x="220" y="162" width="22" height="64" fill="#38BDF8"/>
      <rect x="252" y="138" width="22" height="88" fill="#F59E0B"/>
      <rect x="284" y="114" width="22" height="112" fill="#10B981"/>
      <rect x="642" y="88" width="150" height="156" rx="8" fill="#1E293B"/>
      <path d="M660 210 L692 178 L724 188 L758 128 L778 142" fill="none" stroke="#38BDF8" stroke-width="4"/>
      <circle cx="692" cy="178" r="5" fill="#FDE047"/>
      <circle cx="758" cy="128" r="5" fill="#34D399"/>
      <!-- Curved Diplomatic Briefing Table -->
      <path d="M120 460 Q480 340 840 460 L810 510 Q480 410 150 510 Z" fill="#475569" stroke="#64748B" stroke-width="4"/>
      <!-- Policy Dossiers & Microphones -->
      <rect x="290" y="394" width="66" height="40" rx="5" fill="#F8FAFC"/>
      <rect x="448" y="378" width="66" height="40" rx="5" fill="#38BDF8"/>
      <rect x="606" y="394" width="66" height="40" rx="5" fill="#F8FAFC"/>
      <line x1="340" y1="394" x2="352" y2="364" stroke="#E2E8F0" stroke-width="4"/>
      <line x1="480" y1="378" x2="480" y2="348" stroke="#E2E8F0" stroke-width="4"/>
      <line x1="620" y1="394" x2="608" y2="364" stroke="#E2E8F0" stroke-width="4"/>
    </svg>
  `),
} as const;
