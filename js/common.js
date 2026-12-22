/* =========================================
   ZEUN.B174 - Shared Utilities & Pixel SVG Icons
   ========================================= */
(function () {
  const STORAGE_DEEPWEB = "zeun_deepweb_status";
  const STORAGE_ACH = "zeun_achievements_v4";
  const STORAGE_THEME = "zeun_theme";
  const STORAGE_SFX = "zeun_sfx_enabled";

  const ACH_META = {
    prof: "교수님 방어",
    bulb: "전기세 도둑",
    spin: "인간 원심분리기",
    trash: "삭제된 패킷",
    stamina: "개척력 넘침",
    vibe: "바이브 코더",
    konami: "고전 게이머",
    bday: "3월 2일 축하해",
    deepweb: "딥 웹 탐사자",
    goldrock: "황금 돌멩이",
    mangle: "음원 파괴자"
  };

  /* 16×16 Full-Color 16-Bit Pixel Art SVG Sprites */
  const PIXEL_ICONS = {
    globe:
      '<rect x="3" y="2" width="10" height="12" fill="#1d4ed8"/><rect x="2" y="4" width="12" height="8" fill="#1d4ed8"/><rect x="4" y="1" width="8" height="14" fill="#1e3a8a"/><rect x="4" y="2" width="8" height="12" fill="#38bdf8"/><rect x="2" y="5" width="12" height="6" fill="#38bdf8"/><rect x="4" y="3" width="3" height="3" fill="#4ade80"/><rect x="5" y="6" width="2" height="2" fill="#22c55e"/><rect x="9" y="4" width="3" height="4" fill="#4ade80"/><rect x="8" y="9" width="3" height="3" fill="#22c55e"/><rect x="5" y="2" width="2" height="1" fill="#bae6fd"/><rect x="3" y="4" width="1" height="2" fill="#bae6fd"/><rect x="1" y="5" width="1" height="6" fill="#172554"/><rect x="14" y="5" width="1" height="6" fill="#172554"/><rect x="4" y="14" width="8" height="1" fill="#172554"/>',
    home:
      '<rect x="7" y="1" width="2" height="1" fill="#991b1b"/><rect x="5" y="2" width="6" height="2" fill="#ef4444"/><rect x="3" y="4" width="10" height="2" fill="#f87171"/><rect x="1" y="6" width="14" height="2" fill="#dc2626"/><rect x="3" y="8" width="10" height="6" fill="#fef3c7"/><rect x="3" y="8" width="1" height="6" fill="#d97706"/><rect x="12" y="8" width="1" height="6" fill="#d97706"/><rect x="6" y="10" width="4" height="4" fill="#92400e"/><rect x="7" y="11" width="2" height="3" fill="#b45309"/><rect x="4" y="9" width="1" height="2" fill="#38bdf8"/><rect x="11" y="9" width="1" height="2" fill="#38bdf8"/><rect x="2" y="14" width="12" height="1" fill="#451a03"/>',
    bookmark:
      '<rect x="3" y="1" width="10" height="13" fill="#7f1d1d"/><rect x="4" y="2" width="8" height="11" fill="#ef4444"/><rect x="4" y="2" width="2" height="10" fill="#fca5a5"/><rect x="7" y="2" width="2" height="8" fill="#facc15"/><rect x="6" y="11" width="4" height="2" fill="#7f1d1d"/><rect x="5" y="12" width="6" height="2" fill="#171426"/><rect x="3" y="13" width="2" height="2" fill="#991b1b"/><rect x="11" y="13" width="2" height="2" fill="#991b1b"/><rect x="7" y="10" width="2" height="2" fill="#171426"/>',
    gamepad:
      '<rect x="2" y="4" width="12" height="8" fill="#312e81"/><rect x="1" y="5" width="14" height="6" fill="#4338ca"/><rect x="2" y="5" width="12" height="2" fill="#818cf8"/><rect x="3" y="7" width="3" height="1" fill="#e2e8f0"/><rect x="4" y="6" width="1" height="3" fill="#e2e8f0"/><rect x="10" y="7" width="1" height="1" fill="#ef4444"/><rect x="12" y="7" width="1" height="1" fill="#3b82f6"/><rect x="11" y="6" width="1" height="1" fill="#facc15"/><rect x="11" y="8" width="1" height="1" fill="#4ade80"/><rect x="7" y="9" width="2" height="1" fill="#a5b4fc"/><rect x="2" y="12" width="3" height="1" fill="#1e1b4b"/><rect x="11" y="12" width="3" height="1" fill="#1e1b4b"/>',
    folder:
      '<rect x="1" y="2" width="5" height="2" fill="#b45309"/><rect x="2" y="3" width="4" height="1" fill="#fbbf24"/><rect x="1" y="4" width="14" height="10" fill="#b45309"/><rect x="2" y="5" width="12" height="8" fill="#facc15"/><rect x="2" y="5" width="12" height="2" fill="#fef08a"/><rect x="2" y="12" width="12" height="1" fill="#d97706"/>',
    trophy:
      '<rect x="3" y="1" width="10" height="7" fill="#b45309"/><rect x="4" y="2" width="8" height="5" fill="#facc15"/><rect x="5" y="2" width="2" height="4" fill="#fef08a"/><rect x="1" y="2" width="2" height="4" fill="#d97706"/><rect x="13" y="2" width="2" height="4" fill="#d97706"/><rect x="2" y="5" width="1" height="1" fill="#facc15"/><rect x="13" y="5" width="1" height="1" fill="#facc15"/><rect x="5" y="8" width="6" height="2" fill="#eab308"/><rect x="7" y="10" width="2" height="2" fill="#d97706"/><rect x="4" y="12" width="8" height="2" fill="#78350f"/><rect x="5" y="12" width="6" height="1" fill="#facc15"/>',
    sparkle:
      '<rect x="7" y="1" width="2" height="14" fill="#f59e0b"/><rect x="1" y="7" width="14" height="2" fill="#f59e0b"/><rect x="6" y="4" width="4" height="8" fill="#facc15"/><rect x="4" y="6" width="8" height="4" fill="#facc15"/><rect x="6" y="6" width="4" height="4" fill="#fef08a"/><rect x="7" y="7" width="2" height="2" fill="#ffffff"/>',
    scroll:
      '<rect x="2" y="1" width="12" height="14" fill="#92400e"/><rect x="3" y="2" width="10" height="12" fill="#fef3c7"/><rect x="3" y="2" width="10" height="2" fill="#fde68a"/><rect x="5" y="5" width="6" height="1" fill="#b45309"/><rect x="5" y="7" width="6" height="1" fill="#b45309"/><rect x="5" y="9" width="4" height="1" fill="#b45309"/><rect x="5" y="11" width="5" height="1" fill="#d97706"/>',
    terminal:
      '<rect x="1" y="2" width="14" height="12" fill="#334155"/><rect x="2" y="3" width="12" height="2" fill="#64748b"/><rect x="2" y="5" width="12" height="8" fill="#090910"/><rect x="4" y="7" width="1" height="1" fill="#00ff9d"/><rect x="5" y="8" width="1" height="1" fill="#00ff9d"/><rect x="4" y="9" width="1" height="1" fill="#00ff9d"/><rect x="7" y="9" width="4" height="1" fill="#00ff9d"/><rect x="3" y="3" width="1" height="1" fill="#ef4444"/><rect x="5" y="3" width="1" height="1" fill="#facc15"/><rect x="7" y="3" width="1" height="1" fill="#4ade80"/>',
    github:
      '<rect x="4" y="1" width="8" height="13" fill="#1e1b2e"/><rect x="2" y="3" width="12" height="9" fill="#1e1b2e"/><rect x="4" y="2" width="8" height="11" fill="#4c1d95"/><rect x="3" y="4" width="10" height="7" fill="#6d28d9"/><rect x="4" y="4" width="8" height="6" fill="#0f0a1f"/><rect x="5" y="5" width="2" height="2" fill="#e9d5ff"/><rect x="9" y="5" width="2" height="2" fill="#e9d5ff"/><rect x="6" y="10" width="4" height="4" fill="#e9d5ff"/><rect x="7" y="12" width="2" height="2" fill="#0f0a1f"/>',
    moon:
      '<rect x="5" y="1" width="5" height="2" fill="#ca8a04"/><rect x="3" y="3" width="5" height="2" fill="#facc15"/><rect x="2" y="5" width="4" height="6" fill="#facc15"/><rect x="3" y="11" width="9" height="2" fill="#eab308"/><rect x="5" y="13" width="6" height="2" fill="#ca8a04"/><rect x="11" y="9" width="2" height="3" fill="#fef08a"/><rect x="4" y="4" width="2" height="5" fill="#fef9c3"/><rect x="11" y="2" width="1" height="1" fill="#fef08a"/>',
    sun:
      '<rect x="7" y="1" width="2" height="2" fill="#f97316"/><rect x="7" y="13" width="2" height="2" fill="#f97316"/><rect x="1" y="7" width="2" height="2" fill="#f97316"/><rect x="13" y="7" width="2" height="2" fill="#f97316"/><rect x="3" y="3" width="2" height="2" fill="#fb923c"/><rect x="11" y="3" width="2" height="2" fill="#fb923c"/><rect x="3" y="11" width="2" height="2" fill="#fb923c"/><rect x="11" y="11" width="2" height="2" fill="#fb923c"/><rect x="4" y="4" width="8" height="8" fill="#ea580c"/><rect x="5" y="5" width="6" height="6" fill="#facc15"/><rect x="6" y="6" width="3" height="3" fill="#fef08a"/>',
    grad:
      '<rect x="6" y="2" width="4" height="1" fill="#1e293b"/><rect x="4" y="3" width="8" height="2" fill="#334155"/><rect x="1" y="5" width="14" height="2" fill="#1e293b"/><rect x="2" y="5" width="12" height="1" fill="#475569"/><rect x="4" y="7" width="8" height="2" fill="#334155"/><rect x="4" y="9" width="8" height="4" fill="#1e293b"/><rect x="5" y="10" width="6" height="2" fill="#334155"/><rect x="13" y="7" width="1" height="5" fill="#facc15"/><rect x="12" y="12" width="3" height="2" fill="#eab308"/>',
    cake:
      '<rect x="7" y="1" width="2" height="2" fill="#f97316"/><rect x="7" y="0" width="2" height="1" fill="#facc15"/><rect x="7" y="3" width="2" height="2" fill="#fb7185"/><rect x="3" y="5" width="10" height="3" fill="#fff1f2"/><rect x="2" y="7" width="12" height="7" fill="#9f1239"/><rect x="3" y="8" width="10" height="5" fill="#fda4af"/><rect x="3" y="8" width="10" height="2" fill="#ffffff"/><rect x="4" y="10" width="2" height="1" fill="#fb7185"/><rect x="8" y="10" width="2" height="1" fill="#fb7185"/><rect x="3" y="11" width="10" height="2" fill="#fef3c7"/><rect x="2" y="14" width="12" height="1" fill="#64748b"/>',
    trash:
      '<rect x="5" y="1" width="6" height="1" fill="#475569"/><rect x="2" y="2" width="12" height="2" fill="#64748b"/><rect x="3" y="2" width="10" height="1" fill="#cbd5e1"/><rect x="3" y="4" width="10" height="10" fill="#475569"/><rect x="4" y="5" width="8" height="8" fill="#94a3b8"/><rect x="5" y="6" width="1" height="6" fill="#475569"/><rect x="7" y="6" width="2" height="6" fill="#475569"/><rect x="10" y="6" width="1" height="6" fill="#475569"/><rect x="5" y="4" width="6" height="1" fill="#4ade80"/>',
    lock:
      '<rect x="5" y="1" width="6" height="2" fill="#94a3b8"/><rect x="4" y="3" width="2" height="3" fill="#cbd5e1"/><rect x="10" y="3" width="2" height="3" fill="#94a3b8"/><rect x="2" y="6" width="12" height="8" fill="#92400e"/><rect x="3" y="7" width="10" height="6" fill="#facc15"/><rect x="3" y="7" width="10" height="2" fill="#fef08a"/><rect x="7" y="9" width="2" height="3" fill="#451a03"/>',
    unlock:
      '<rect x="5" y="1" width="6" height="2" fill="#94a3b8"/><rect x="4" y="3" width="2" height="3" fill="#cbd5e1"/><rect x="2" y="6" width="12" height="8" fill="#065f46"/><rect x="3" y="7" width="10" height="6" fill="#34d399"/><rect x="3" y="7" width="10" height="2" fill="#a7f3d0"/><rect x="7" y="9" width="2" height="3" fill="#064e3b"/>',
    onion:
      '<rect x="7" y="1" width="2" height="2" fill="#00ff9d"/><rect x="5" y="3" width="6" height="2" fill="#7e22ce"/><rect x="3" y="5" width="10" height="7" fill="#581c87"/><rect x="4" y="6" width="8" height="5" fill="#a855f7"/><rect x="5" y="7" width="6" height="4" fill="#d8b4fe"/><rect x="7" y="6" width="2" height="5" fill="#00ff9d"/><rect x="5" y="12" width="6" height="2" fill="#581c87"/><rect x="6" y="14" width="4" height="1" fill="#00ff9d"/>',
    cup:
      '<rect x="9" y="1" width="2" height="5" fill="#38bdf8"/><rect x="11" y="1" width="2" height="1" fill="#7dd3fc"/><rect x="3" y="5" width="10" height="2" fill="#475569"/><rect x="4" y="5" width="8" height="1" fill="#e2e8f0"/><rect x="3" y="7" width="10" height="7" fill="#9d174d"/><rect x="4" y="7" width="8" height="6" fill="#f472b6"/><rect x="4" y="7" width="3" height="5" fill="#fbcfe8"/><rect x="4" y="13" width="8" height="1" fill="#475569"/><rect x="9" y="10" width="1" height="1" fill="#fef08a"/>',
    sword:
      '<rect x="12" y="1" width="3" height="3" fill="#f8fafc"/><rect x="10" y="3" width="3" height="3" fill="#cbd5e1"/><rect x="8" y="5" width="3" height="3" fill="#94a3b8"/><rect x="6" y="7" width="3" height="3" fill="#cbd5e1"/><rect x="13" y="1" width="1" height="2" fill="#ffffff"/><rect x="4" y="8" width="5" height="2" fill="#eab308"/><rect x="5" y="7" width="2" height="5" fill="#facc15"/><rect x="7" y="9" width="2" height="2" fill="#dc2626"/><rect x="3" y="11" width="2" height="2" fill="#7f1d1d"/><rect x="1" y="13" width="2" height="2" fill="#facc15"/>',
    bubble:
      '<rect x="3" y="2" width="7" height="7" fill="#0284c7"/><rect x="2" y="3" width="9" height="5" fill="#38bdf8"/><rect x="4" y="1" width="5" height="9" fill="#7dd3fc"/><rect x="3" y="3" width="3" height="2" fill="#e0f2fe"/><rect x="4" y="2" width="1" height="1" fill="#ffffff"/><rect x="10" y="9" width="4" height="4" fill="#22d3ee"/><rect x="11" y="8" width="2" height="6" fill="#67e8f9"/><rect x="10" y="10" width="1" height="1" fill="#ffffff"/>',
    blocks:
      '<rect x="2" y="2" width="12" height="5" fill="#b45309"/><rect x="3" y="3" width="10" height="3" fill="#f59e0b"/><rect x="3" y="3" width="5" height="1" fill="#fde68a"/><rect x="2" y="7" width="12" height="6" fill="#9a3412"/><rect x="3" y="8" width="10" height="4" fill="#facc15"/><rect x="4" y="9" width="3" height="2" fill="#fef08a"/><rect x="4" y="1" width="3" height="1" fill="#f59e0b"/><rect x="9" y="1" width="3" height="1" fill="#f59e0b"/>',
    mixer:
      '<rect x="1" y="1" width="14" height="14" fill="#0f0a24"/><rect x="2" y="2" width="12" height="12" fill="#1e1640"/><rect x="4" y="3" width="1" height="10" fill="#475569"/><rect x="8" y="3" width="1" height="10" fill="#475569"/><rect x="12" y="3" width="1" height="10" fill="#475569"/><rect x="3" y="5" width="3" height="2" fill="#00f5d4"/><rect x="7" y="9" width="3" height="2" fill="#ff2a85"/><rect x="11" y="4" width="3" height="2" fill="#facc15"/>',
    planet:
      '<rect x="4" y="3" width="8" height="10" fill="#581c87"/><rect x="3" y="5" width="10" height="6" fill="#7e22ce"/><rect x="5" y="4" width="6" height="8" fill="#a855f7"/><rect x="5" y="4" width="3" height="3" fill="#d8b4fe"/><rect x="1" y="7" width="14" height="2" fill="#00f5d4"/><rect x="2" y="8" width="12" height="1" fill="#facc15"/><rect x="10" y="9" width="2" height="2" fill="#6b21a8"/>',
    flask:
      '<rect x="5" y="1" width="6" height="2" fill="#64748b"/><rect x="6" y="3" width="4" height="3" fill="#cbd5e1"/><rect x="4" y="6" width="8" height="2" fill="#94a3b8"/><rect x="2" y="8" width="12" height="6" fill="#166534"/><rect x="3" y="9" width="10" height="4" fill="#4ade80"/><rect x="4" y="9" width="3" height="3" fill="#bbf7d0"/><rect x="9" y="10" width="2" height="2" fill="#22c55e"/><rect x="2" y="14" width="12" height="1" fill="#475569"/>',
    play:
      '<rect x="3" y="2" width="2" height="12" fill="#15803d"/><rect x="5" y="3" width="2" height="10" fill="#22c55e"/><rect x="7" y="4" width="2" height="8" fill="#4ade80"/><rect x="9" y="5" width="2" height="6" fill="#4ade80"/><rect x="11" y="6" width="2" height="4" fill="#86efac"/><rect x="13" y="7" width="1" height="2" fill="#bbf7d0"/>',
    code:
      '<rect x="4" y="3" width="2" height="2" fill="#38bdf8"/><rect x="2" y="5" width="2" height="2" fill="#0284c7"/><rect x="1" y="7" width="2" height="2" fill="#38bdf8"/><rect x="2" y="9" width="2" height="2" fill="#0284c7"/><rect x="4" y="11" width="2" height="2" fill="#38bdf8"/><rect x="10" y="3" width="2" height="2" fill="#a855f7"/><rect x="12" y="5" width="2" height="2" fill="#7e22ce"/><rect x="13" y="7" width="2" height="2" fill="#a855f7"/><rect x="12" y="9" width="2" height="2" fill="#7e22ce"/><rect x="10" y="11" width="2" height="2" fill="#a855f7"/><rect x="7" y="4" width="2" height="8" fill="#facc15"/>',
    brush:
      '<rect x="11" y="1" width="3" height="3" fill="#b45309"/><rect x="9" y="3" width="3" height="3" fill="#d97706"/><rect x="7" y="5" width="3" height="3" fill="#f59e0b"/><rect x="5" y="7" width="3" height="3" fill="#94a3b8"/><rect x="3" y="9" width="3" height="3" fill="#ec4899"/><rect x="2" y="11" width="3" height="3" fill="#f472b6"/><rect x="1" y="13" width="2" height="2" fill="#00f5d4"/>',
    music:
      '<rect x="5" y="2" width="9" height="2" fill="#ff2a85"/><rect x="5" y="4" width="2" height="7" fill="#ec4899"/><rect x="12" y="4" width="2" height="7" fill="#00f5d4"/><rect x="3" y="10" width="4" height="4" fill="#be185d"/><rect x="4" y="11" width="2" height="2" fill="#f472b6"/><rect x="10" y="10" width="4" height="4" fill="#0d9488"/><rect x="11" y="11" width="2" height="2" fill="#5eead4"/>',
    train:
      '<rect x="4" y="1" width="8" height="2" fill="#1e3a8a"/><rect x="3" y="3" width="10" height="8" fill="#2563eb"/><rect x="4" y="4" width="8" height="3" fill="#bae6fd"/><rect x="3" y="7" width="10" height="2" fill="#facc15"/><rect x="4" y="9" width="2" height="2" fill="#fef08a"/><rect x="10" y="9" width="2" height="2" fill="#fef08a"/><rect x="4" y="11" width="8" height="2" fill="#334155"/><rect x="3" y="13" width="2" height="2" fill="#94a3b8"/><rect x="11" y="13" width="2" height="2" fill="#94a3b8"/>',
    refresh:
      '<rect x="4" y="2" width="7" height="2" fill="#0ea5e9"/><rect x="2" y="4" width="3" height="3" fill="#38bdf8"/><rect x="11" y="3" width="2" height="3" fill="#7dd3fc"/><rect x="10" y="5" width="4" height="1" fill="#0284c7"/><rect x="4" y="12" width="8" height="2" fill="#0ea5e9"/><rect x="11" y="9" width="3" height="3" fill="#38bdf8"/><rect x="3" y="10" width="2" height="2" fill="#7dd3fc"/>',
    doc:
      '<rect x="3" y="1" width="8" height="14" fill="#64748b"/><rect x="11" y="3" width="2" height="12" fill="#64748b"/><rect x="4" y="2" width="6" height="12" fill="#f8fafc"/><rect x="10" y="4" width="2" height="10" fill="#f8fafc"/><rect x="10" y="2" width="2" height="2" fill="#cbd5e1"/><rect x="5" y="5" width="5" height="1" fill="#3b82f6"/><rect x="5" y="7" width="5" height="1" fill="#94a3b8"/><rect x="5" y="9" width="5" height="1" fill="#94a3b8"/><rect x="5" y="11" width="3" height="1" fill="#94a3b8"/>',
    bolt:
      '<rect x="8" y="1" width="4" height="2" fill="#ca8a04"/><rect x="6" y="3" width="5" height="3" fill="#facc15"/><rect x="4" y="6" width="8" height="2" fill="#fde047"/><rect x="7" y="8" width="4" height="3" fill="#facc15"/><rect x="5" y="11" width="4" height="2" fill="#eab308"/><rect x="4" y="13" width="2" height="2" fill="#a16207"/><rect x="7" y="2" width="2" height="4" fill="#fef9c3"/><rect x="6" y="7" width="3" height="1" fill="#ffffff"/>',
    crown:
      '<rect x="2" y="11" width="12" height="3" fill="#b45309"/><rect x="2" y="5" width="2" height="6" fill="#facc15"/><rect x="12" y="5" width="2" height="6" fill="#facc15"/><rect x="7" y="3" width="2" height="8" fill="#facc15"/><rect x="4" y="7" width="3" height="4" fill="#eab308"/><rect x="9" y="7" width="3" height="4" fill="#eab308"/><rect x="2" y="12" width="12" height="1" fill="#fef08a"/><rect x="2" y="4" width="2" height="1" fill="#ef4444"/><rect x="7" y="2" width="2" height="1" fill="#38bdf8"/><rect x="12" y="4" width="2" height="1" fill="#ef4444"/><rect x="5" y="9" width="1" height="2" fill="#22c55e"/><rect x="10" y="9" width="1" height="2" fill="#22c55e"/>',
    warn:
      '<rect x="7" y="1" width="2" height="2" fill="#92400e"/><rect x="5" y="3" width="6" height="2" fill="#b45309"/><rect x="3" y="5" width="10" height="4" fill="#d97706"/><rect x="1" y="9" width="14" height="5" fill="#92400e"/><rect x="6" y="3" width="4" height="2" fill="#facc15"/><rect x="4" y="5" width="8" height="4" fill="#facc15"/><rect x="2" y="9" width="12" height="4" fill="#facc15"/><rect x="7" y="6" width="2" height="4" fill="#1e1b2e"/><rect x="7" y="11" width="2" height="2" fill="#1e1b2e"/>',
    fire:
      '<rect x="7" y="1" width="2" height="2" fill="#dc2626"/><rect x="5" y="3" width="5" height="3" fill="#ef4444"/><rect x="3" y="6" width="10" height="6" fill="#dc2626"/><rect x="4" y="12" width="8" height="2" fill="#991b1b"/><rect x="6" y="5" width="4" height="7" fill="#f97316"/><rect x="5" y="7" width="6" height="5" fill="#fb923c"/><rect x="6" y="9" width="4" height="4" fill="#facc15"/><rect x="7" y="10" width="2" height="3" fill="#fef08a"/>',
    skull:
      '<rect x="4" y="1" width="8" height="2" fill="#94a3b8"/><rect x="2" y="3" width="12" height="6" fill="#e2e8f0"/><rect x="3" y="2" width="10" height="2" fill="#f8fafc"/><rect x="4" y="9" width="8" height="5" fill="#cbd5e1"/><rect x="4" y="5" width="3" height="3" fill="#0f172a"/><rect x="9" y="5" width="3" height="3" fill="#0f172a"/><rect x="7" y="8" width="2" height="2" fill="#1e293b"/><rect x="5" y="11" width="1" height="2" fill="#0f172a"/><rect x="7" y="11" width="2" height="2" fill="#0f172a"/><rect x="10" y="11" width="1" height="2" fill="#0f172a"/>',
    boom:
      '<rect x="7" y="1" width="2" height="3" fill="#ef4444"/><rect x="7" y="12" width="2" height="3" fill="#ef4444"/><rect x="1" y="7" width="3" height="2" fill="#ef4444"/><rect x="12" y="7" width="3" height="2" fill="#ef4444"/><rect x="2" y="2" width="3" height="3" fill="#f97316"/><rect x="11" y="2" width="3" height="3" fill="#f97316"/><rect x="2" y="11" width="3" height="3" fill="#f97316"/><rect x="11" y="11" width="3" height="3" fill="#f97316"/><rect x="4" y="4" width="8" height="8" fill="#f97316"/><rect x="5" y="5" width="6" height="6" fill="#facc15"/><rect x="6" y="6" width="4" height="4" fill="#ffffff"/>',
    vortex:
      '<rect x="4" y="1" width="8" height="2" fill="#2563eb"/><rect x="2" y="3" width="3" height="8" fill="#38bdf8"/><rect x="11" y="3" width="3" height="8" fill="#6366f1"/><rect x="4" y="13" width="8" height="2" fill="#06b6d4"/><rect x="5" y="4" width="6" height="2" fill="#7dd3fc"/><rect x="5" y="10" width="6" height="2" fill="#22d3ee"/><rect x="4" y="6" width="2" height="4" fill="#a5b4fc"/><rect x="10" y="6" width="2" height="4" fill="#a855f7"/><rect x="6" y="6" width="4" height="4" fill="#ffffff"/><rect x="7" y="7" width="2" height="2" fill="#00f5d4"/>',
    speaker:
      '<rect x="2" y="5" width="4" height="6" fill="#475569"/><rect x="3" y="6" width="2" height="4" fill="#94a3b8"/><rect x="6" y="3" width="2" height="10" fill="#334155"/><rect x="8" y="2" width="2" height="12" fill="#64748b"/><rect x="11" y="5" width="1" height="6" fill="#38bdf8"/><rect x="13" y="3" width="1" height="10" fill="#00f5d4"/>',
    mute:
      '<rect x="2" y="5" width="4" height="6" fill="#475569"/><rect x="3" y="6" width="2" height="4" fill="#94a3b8"/><rect x="6" y="3" width="2" height="10" fill="#334155"/><rect x="8" y="2" width="2" height="12" fill="#64748b"/><rect x="11" y="5" width="1" height="1" fill="#ef4444"/><rect x="14" y="5" width="1" height="1" fill="#ef4444"/><rect x="12" y="6" width="2" height="4" fill="#ef4444"/><rect x="11" y="10" width="1" height="1" fill="#ef4444"/><rect x="14" y="10" width="1" height="1" fill="#ef4444"/>',
    dice:
      '<rect x="2" y="2" width="12" height="12" fill="#334155"/><rect x="3" y="3" width="10" height="10" fill="#f8fafc"/><rect x="3" y="3" width="10" height="1" fill="#ffffff"/><rect x="4" y="4" width="2" height="2" fill="#ef4444"/><rect x="10" y="4" width="2" height="2" fill="#1e293b"/><rect x="7" y="7" width="2" height="2" fill="#ef4444"/><rect x="4" y="10" width="2" height="2" fill="#1e293b"/><rect x="10" y="10" width="2" height="2" fill="#1e293b"/>',
    save:
      '<rect x="2" y="1" width="12" height="14" fill="#1e3a8a"/><rect x="3" y="2" width="10" height="12" fill="#2563eb"/><rect x="4" y="2" width="7" height="5" fill="#e2e8f0"/><rect x="8" y="3" width="2" height="3" fill="#1e3a8a"/><rect x="4" y="8" width="8" height="6" fill="#f8fafc"/><rect x="5" y="10" width="6" height="1" fill="#64748b"/><rect x="5" y="12" width="4" height="1" fill="#94a3b8"/>',
    bulb:
      '<rect x="5" y="1" width="6" height="2" fill="#ca8a04"/><rect x="3" y="3" width="10" height="6" fill="#facc15"/><rect x="4" y="3" width="4" height="4" fill="#fef9c3"/><rect x="5" y="9" width="6" height="2" fill="#eab308"/><rect x="5" y="11" width="6" height="3" fill="#64748b"/><rect x="6" y="14" width="4" height="1" fill="#334155"/><rect x="7" y="5" width="2" height="4" fill="#f97316"/>',
    leaf:
      '<rect x="9" y="1" width="5" height="3" fill="#15803d"/><rect x="6" y="3" width="7" height="4" fill="#22c55e"/><rect x="3" y="6" width="8" height="5" fill="#4ade80"/><rect x="4" y="11" width="5" height="2" fill="#16a34a"/><rect x="2" y="12" width="2" height="3" fill="#166534"/><rect x="5" y="9" width="2" height="2" fill="#86efac"/><rect x="8" y="6" width="2" height="2" fill="#bbf7d0"/>',
    wave:
      '<rect x="1" y="5" width="14" height="9" fill="#0369a1"/><rect x="1" y="6" width="14" height="6" fill="#0284c7"/><rect x="2" y="4" width="4" height="3" fill="#38bdf8"/><rect x="8" y="4" width="5" height="3" fill="#38bdf8"/><rect x="3" y="4" width="2" height="1" fill="#e0f2fe"/><rect x="9" y="4" width="3" height="1" fill="#e0f2fe"/><rect x="2" y="9" width="5" height="2" fill="#7dd3fc"/><rect x="9" y="10" width="5" height="1" fill="#7dd3fc"/>',
    drop:
      '<rect x="7" y="1" width="2" height="2" fill="#0284c7"/><rect x="6" y="3" width="4" height="2" fill="#0ea5e9"/><rect x="4" y="5" width="8" height="4" fill="#38bdf8"/><rect x="3" y="8" width="10" height="4" fill="#0284c7"/><rect x="5" y="12" width="6" height="2" fill="#0369a1"/><rect x="5" y="6" width="2" height="4" fill="#bae6fd"/><rect x="6" y="5" width="1" height="2" fill="#ffffff"/>',
    brain:
      '<rect x="4" y="2" width="8" height="11" fill="#be185d"/><rect x="2" y="4" width="12" height="7" fill="#ec4899"/><rect x="3" y="3" width="4" height="4" fill="#f9a8d4"/><rect x="9" y="3" width="4" height="4" fill="#f472b6"/><rect x="7" y="3" width="2" height="9" fill="#9d174d"/><rect x="4" y="7" width="2" height="2" fill="#fbcfe8"/><rect x="10" y="7" width="2" height="2" fill="#fbcfe8"/><rect x="6" y="13" width="4" height="2" fill="#9d174d"/>',
    check:
      '<rect x="2" y="2" width="12" height="12" fill="#15803d"/><rect x="3" y="3" width="10" height="10" fill="#22c55e"/><rect x="10" y="4" width="2" height="2" fill="#ffffff"/><rect x="8" y="6" width="2" height="2" fill="#ffffff"/><rect x="6" y="8" width="2" height="2" fill="#ffffff"/><rect x="4" y="7" width="2" height="2" fill="#ffffff"/><rect x="6" y="10" width="2" height="1" fill="#bbf7d0"/>',
    wrench:
      '<rect x="9" y="1" width="5" height="3" fill="#64748b"/><rect x="10" y="2" width="2" height="2" fill="#cbd5e1"/><rect x="8" y="4" width="5" height="3" fill="#94a3b8"/><rect x="6" y="6" width="3" height="3" fill="#cbd5e1"/><rect x="4" y="8" width="3" height="3" fill="#94a3b8"/><rect x="2" y="10" width="3" height="3" fill="#64748b"/><rect x="1" y="12" width="3" height="3" fill="#475569"/>',
    coffee:
      '<rect x="4" y="1" width="1" height="3" fill="#cbd5e1"/><rect x="7" y="0" width="1" height="4" fill="#e2e8f0"/><rect x="10" y="1" width="1" height="3" fill="#cbd5e1"/><rect x="2" y="5" width="10" height="8" fill="#78350f"/><rect x="3" y="6" width="8" height="6" fill="#fef3c7"/><rect x="3" y="6" width="8" height="2" fill="#92400e"/><rect x="12" y="6" width="3" height="5" fill="#d97706"/><rect x="12" y="7" width="2" height="3" fill="#1e1b2e"/><rect x="1" y="13" width="12" height="2" fill="#94a3b8"/>',
    gear:
      '<rect x="6" y="1" width="4" height="2" fill="#64748b"/><rect x="6" y="13" width="4" height="2" fill="#64748b"/><rect x="1" y="6" width="2" height="4" fill="#64748b"/><rect x="13" y="6" width="2" height="4" fill="#64748b"/><rect x="3" y="3" width="10" height="10" fill="#475569"/><rect x="4" y="4" width="8" height="8" fill="#94a3b8"/><rect x="5" y="5" width="6" height="6" fill="#cbd5e1"/><rect x="6" y="6" width="4" height="4" fill="#1e293b"/>',
    cube:
      '<rect x="4" y="1" width="8" height="3" fill="#fde047"/><rect x="2" y="3" width="12" height="3" fill="#facc15"/><rect x="2" y="6" width="6" height="8" fill="#d97706"/><rect x="8" y="6" width="6" height="8" fill="#b45309"/><rect x="3" y="6" width="4" height="6" fill="#f59e0b"/><rect x="9" y="6" width="4" height="6" fill="#92400e"/><rect x="4" y="14" width="8" height="1" fill="#78350f"/>',
    screen:
      '<rect x="1" y="2" width="14" height="10" fill="#334155"/><rect x="2" y="3" width="12" height="8" fill="#0f172a"/><rect x="3" y="4" width="10" height="6" fill="#0284c7"/><rect x="4" y="5" width="4" height="2" fill="#7dd3fc"/><rect x="6" y="12" width="4" height="2" fill="#475569"/><rect x="4" y="14" width="8" height="1" fill="#64748b"/>',
    fish:
      '<rect x="1" y="5" width="3" height="6" fill="#f97316"/><rect x="4" y="4" width="8" height="8" fill="#fb923c"/><rect x="5" y="5" width="6" height="6" fill="#fdba74"/><rect x="12" y="5" width="3" height="6" fill="#f97316"/><rect x="7" y="4" width="2" height="8" fill="#ffffff"/><rect x="11" y="6" width="2" height="2" fill="#0f172a"/><rect x="6" y="2" width="4" height="2" fill="#ea580c"/><rect x="6" y="12" width="3" height="2" fill="#ea580c"/>',
    clock:
      '<rect x="4" y="1" width="8" height="14" fill="#1e3a8a"/><rect x="1" y="4" width="14" height="8" fill="#1e3a8a"/><rect x="3" y="3" width="10" height="10" fill="#38bdf8"/><rect x="4" y="4" width="8" height="8" fill="#f8fafc"/><rect x="7" y="5" width="2" height="4" fill="#0f172a"/><rect x="8" y="8" width="3" height="1" fill="#dc2626"/>',
    orb:
      '<rect x="4" y="1" width="8" height="10" fill="#581c87"/><rect x="3" y="2" width="10" height="8" fill="#9333ea"/><rect x="4" y="3" width="8" height="6" fill="#c084fc"/><rect x="5" y="3" width="3" height="2" fill="#f3e8ff"/><rect x="8" y="6" width="2" height="2" fill="#38bdf8"/><rect x="4" y="11" width="8" height="2" fill="#78350f"/><rect x="2" y="13" width="12" height="2" fill="#451a03"/>',
    bell:
      '<rect x="7" y="1" width="2" height="2" fill="#b45309"/><rect x="5" y="3" width="6" height="2" fill="#facc15"/><rect x="3" y="5" width="10" height="5" fill="#eab308"/><rect x="4" y="5" width="3" height="4" fill="#fef08a"/><rect x="1" y="10" width="14" height="2" fill="#b45309"/><rect x="6" y="12" width="4" height="2" fill="#78350f"/><rect x="7" y="13" width="2" height="2" fill="#facc15"/>',
    blueberry:
      '<rect x="4" y="2" width="8" height="11" fill="#1e1b4b"/><rect x="2" y="4" width="12" height="7" fill="#312e81"/><rect x="4" y="3" width="8" height="9" fill="#4f46e5"/><rect x="4" y="4" width="3" height="3" fill="#818cf8"/><rect x="5" y="4" width="1" height="1" fill="#e0e7ff"/><rect x="6" y="1" width="4" height="2" fill="#166534"/><rect x="7" y="1" width="2" height="1" fill="#4ade80"/>',
    strawberry:
      '<rect x="5" y="1" width="6" height="2" fill="#15803d"/><rect x="3" y="2" width="10" height="2" fill="#22c55e"/><rect x="3" y="4" width="10" height="6" fill="#e11d48"/><rect x="4" y="10" width="8" height="3" fill="#be123c"/><rect x="6" y="13" width="4" height="2" fill="#9f1239"/><rect x="4" y="5" width="8" height="5" fill="#fb7185"/><rect x="5" y="6" width="1" height="1" fill="#fef08a"/><rect x="9" y="6" width="1" height="1" fill="#fef08a"/><rect x="7" y="8" width="1" height="1" fill="#fef08a"/><rect x="5" y="10" width="1" height="1" fill="#fef08a"/><rect x="10" y="9" width="1" height="1" fill="#fef08a"/>',
    milk:
      '<rect x="5" y="1" width="6" height="2" fill="#94a3b8"/><rect x="4" y="3" width="8" height="2" fill="#38bdf8"/><rect x="3" y="5" width="10" height="9" fill="#cbd5e1"/><rect x="4" y="6" width="8" height="7" fill="#ffffff"/><rect x="4" y="8" width="8" height="3" fill="#7dd3fc"/><rect x="5" y="9" width="6" height="1" fill="#0284c7"/>',
    berrymix:
      '<rect x="2" y="4" width="6" height="7" fill="#4f46e5"/><rect x="3" y="5" width="2" height="2" fill="#a5b4fc"/><rect x="8" y="4" width="6" height="7" fill="#e11d48"/><rect x="9" y="5" width="2" height="2" fill="#fda4af"/><rect x="4" y="11" width="8" height="3" fill="#7e22ce"/><rect x="6" y="2" width="4" height="2" fill="#22c55e"/>',
    rainbow:
      '<rect x="2" y="4" width="12" height="2" fill="#ef4444"/><rect x="1" y="6" width="14" height="2" fill="#f97316"/><rect x="1" y="8" width="14" height="2" fill="#facc15"/><rect x="1" y="10" width="14" height="2" fill="#22c55e"/><rect x="2" y="12" width="12" height="2" fill="#3b82f6"/><rect x="4" y="14" width="8" height="1" fill="#a855f7"/><rect x="5" y="6" width="6" height="6" fill="#f8fafc"/>',
    stop:
      '<rect x="4" y="1" width="8" height="14" fill="#7f1d1d"/><rect x="1" y="4" width="14" height="8" fill="#7f1d1d"/><rect x="3" y="3" width="10" height="10" fill="#dc2626"/><rect x="4" y="4" width="8" height="8" fill="#ef4444"/><rect x="4" y="7" width="8" height="2" fill="#ffffff"/>',
    flag:
      '<rect x="2" y="1" width="2" height="14" fill="#475569"/><rect x="4" y="2" width="10" height="6" fill="#dc2626"/><rect x="4" y="3" width="9" height="4" fill="#ef4444"/><rect x="5" y="3" width="4" height="2" fill="#fca5a5"/><rect x="1" y="14" width="4" height="1" fill="#334155"/>',
    chat:
      '<rect x="2" y="2" width="12" height="9" fill="#334155"/><rect x="3" y="3" width="10" height="7" fill="#f8fafc"/><rect x="4" y="11" width="3" height="2" fill="#f8fafc"/><rect x="3" y="11" width="1" height="3" fill="#334155"/><rect x="5" y="5" width="6" height="1" fill="#64748b"/><rect x="5" y="7" width="4" height="1" fill="#94a3b8"/>',
    tape:
      '<rect x="1" y="3" width="14" height="10" fill="#1e293b"/><rect x="2" y="4" width="12" height="8" fill="#475569"/><rect x="3" y="5" width="10" height="4" fill="#e2e8f0"/><rect x="4" y="6" width="2" height="2" fill="#0f172a"/><rect x="10" y="6" width="2" height="2" fill="#0f172a"/><rect x="6" y="6" width="4" height="2" fill="#ff2a85"/><rect x="4" y="10" width="8" height="2" fill="#0f172a"/>',
    phone:
      '<rect x="2" y="2" width="12" height="3" fill="#dc2626"/><rect x="2" y="5" width="3" height="2" fill="#991b1b"/><rect x="11" y="5" width="3" height="2" fill="#991b1b"/><rect x="4" y="6" width="8" height="7" fill="#b91c1c"/><rect x="5" y="7" width="6" height="5" fill="#f8fafc"/><rect x="7" y="8" width="2" height="3" fill="#1e293b"/>',
    star:
      '<rect x="7" y="1" width="2" height="4" fill="#f59e0b"/><rect x="5" y="4" width="6" height="5" fill="#facc15"/><rect x="1" y="6" width="14" height="2" fill="#facc15"/><rect x="3" y="8" width="10" height="3" fill="#eab308"/><rect x="3" y="11" width="3" height="3" fill="#d97706"/><rect x="10" y="11" width="3" height="3" fill="#d97706"/><rect x="6" y="5" width="4" height="4" fill="#fef08a"/>',
    heart:
      '<rect x="3" y="2" width="3" height="2" fill="#db2777"/><rect x="10" y="2" width="3" height="2" fill="#db2777"/><rect x="2" y="4" width="12" height="4" fill="#ec4899"/><rect x="3" y="8" width="10" height="3" fill="#db2777"/><rect x="5" y="11" width="6" height="2" fill="#be185d"/><rect x="7" y="13" width="2" height="2" fill="#9d174d"/><rect x="4" y="4" width="2" height="2" fill="#fbcfe8"/>',
    eye:
      '<rect x="4" y="4" width="8" height="8" fill="#1e1b2e"/><rect x="1" y="7" width="14" height="2" fill="#1e1b2e"/><rect x="3" y="5" width="10" height="6" fill="#f8fafc"/><rect x="5" y="5" width="6" height="6" fill="#7c3aed"/><rect x="6" y="6" width="4" height="4" fill="#0f172a"/><rect x="6" y="6" width="2" height="1" fill="#e9d5ff"/>',
    card:
      '<rect x="3" y="1" width="10" height="14" fill="#475569"/><rect x="4" y="2" width="8" height="12" fill="#f8fafc"/><rect x="5" y="3" width="2" height="2" fill="#ef4444"/><rect x="7" y="6" width="2" height="4" fill="#a855f7"/><rect x="6" y="7" width="4" height="2" fill="#a855f7"/><rect x="9" y="11" width="2" height="2" fill="#ef4444"/>',
    chip:
      '<rect x="2" y="4" width="12" height="9" fill="#b45309"/><rect x="3" y="5" width="10" height="7" fill="#facc15"/><rect x="4" y="6" width="8" height="5" fill="#fde047"/><rect x="5" y="7" width="2" height="1" fill="#d97706"/><rect x="9" y="9" width="2" height="1" fill="#d97706"/><rect x="6" y="10" width="1" height="1" fill="#b45309"/>',
    rock:
      '<rect x="5" y="3" width="6" height="2" fill="#cbd5e1"/><rect x="3" y="5" width="10" height="6" fill="#94a3b8"/><rect x="2" y="8" width="12" height="4" fill="#64748b"/><rect x="4" y="12" width="8" height="2" fill="#334155"/><rect x="5" y="5" width="3" height="2" fill="#e2e8f0"/>',
    partyhat:
      '<rect x="7" y="0" width="2" height="2" fill="#facc15"/><rect x="6" y="1" width="1" height="1" fill="#fef08a"/><rect x="7" y="2" width="2" height="2" fill="#ec4899"/><rect x="6" y="4" width="4" height="2" fill="#ec4899"/><rect x="8" y="4" width="2" height="2" fill="#38bdf8"/><rect x="5" y="6" width="6" height="2" fill="#facc15"/><rect x="5" y="6" width="3" height="2" fill="#ec4899"/><rect x="4" y="8" width="8" height="2" fill="#38bdf8"/><rect x="7" y="8" width="5" height="2" fill="#a855f7"/><rect x="3" y="10" width="10" height="2" fill="#facc15"/><rect x="3" y="10" width="4" height="2" fill="#38bdf8"/><rect x="8" y="10" width="5" height="2" fill="#ec4899"/><rect x="2" y="12" width="12" height="2" fill="#fff7ed"/><rect x="2" y="12" width="2" height="2" fill="#fb7185"/><rect x="7" y="12" width="2" height="2" fill="#38bdf8"/><rect x="12" y="12" width="2" height="2" fill="#facc15"/><rect x="3" y="14" width="10" height="1" fill="#d97706"/>'
  };

  function icon(name, size) {
    const s = size || 14;
    const body = PIXEL_ICONS[name] || PIXEL_ICONS.globe;
    return `<svg class="px-svg" width="${s}" height="${s}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
  }

  function hydrateIcons(scope) {
    const root = scope || document;
    root.querySelectorAll("[data-icon]").forEach((el) => {
      const name = el.getAttribute("data-icon");
      const size = Number(el.getAttribute("data-size")) || 14;
      el.innerHTML = icon(name, size);
      el.removeAttribute("data-icon");
    });
  }

  function initClock(selector) {
    const target = selector || "#task-clock";
    const el = document.querySelector(target);
    if (!el) return;
    const tick = () => {
      el.textContent = new Date().toTimeString().slice(0, 8);
    };
    tick();
    setInterval(tick, 1000);
  }

  function setThemeBtnContent(btn, isDark) {
    if (!btn) return;
    btn.innerHTML = isDark ? `${icon("sun", 13)} 라이트` : `${icon("moon", 13)} 다크`;
  }

  function initTheme(btnSelector) {
    const btn = document.querySelector(btnSelector || "#theme-toggle-btn");
    const isDark = localStorage.getItem(STORAGE_THEME) === "dark";
    if (isDark) {
      document.body.classList.add("dark-mode");
    }
    setThemeBtnContent(btn, isDark);
    return btn;
  }

  function ensureToastContainer() {
    let c = document.getElementById("toast-container");
    if (!c) {
      c = document.createElement("div");
      c.id = "toast-container";
      document.body.appendChild(c);
    }
    return c;
  }

  function showToast(title, desc) {
    const container = ensureToastContainer();
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<strong>${title}</strong>${desc || ""}`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.4s";
      setTimeout(() => el.remove(), 400);
    }, 3200);
  }

  function getAchievements() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_ACH) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function renderAchievements(gridId, countId, fillId) {
    const list = getAchievements();
    const total = Object.keys(ACH_META).length;
    const countEl = document.getElementById(countId || "ach-count-label");
    const fillEl = document.getElementById(fillId || "ach-progress-fill");
    const gridEl = document.getElementById(gridId || "ach-grid");

    if (countEl) countEl.textContent = `${list.length} / ${total}`;
    if (fillEl) fillEl.style.width = `${(list.length / total) * 100}%`;
    if (gridEl) {
      gridEl.innerHTML = Object.entries(ACH_META)
        .map(([key, label]) => {
          const done = list.includes(key);
          return `<div class="ach-slot ${done ? "done" : ""}">${done ? `${icon("trophy", 11)} ${label}` : `${icon("lock", 11)} ???`}</div>`;
        })
        .join("");
    }
  }

  function unlockAchievement(id, customMsg) {
    if (!ACH_META[id]) return;
    const list = getAchievements();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem(STORAGE_ACH, JSON.stringify(list));
      renderAchievements();
      playSfx("achievement");
      showToast(`${icon("trophy", 12)} 업적 달성: ${ACH_META[id]}`, customMsg || "새로운 이스터에그를 발견했습니다!");
    } else if (customMsg) {
      showToast(ACH_META[id], customMsg);
    }
  }

  function renderDirectoryTree(selector, opts) {
    const el = document.querySelector(selector || "#folder-tree");
    if (!el) return;
    const cfg = opts || {};
    const root = cfg.root || ".";
    const current = cfg.current || "";
    const cur = (key) => (current === key ? ' class="current"' : "");

    el.innerHTML = [
      `<li><a href="${root}/index.html"${cur("index")}>${icon("home", 13)} 홈 (Surface)</a></li>`,
      `<li><span class="tree-group-label">${icon("gamepad", 12)} WEB GAMES</span></li>`,
      `<li class="tree-sub"><a href="${root}/games/juice.html"${cur("juice")}>${icon("cup", 13)} 쥬스 조합소</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/metal.html"${cur("metal")}>${icon("sword", 13)} 블랙 메탈 신전</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/aero.html"${cur("aero")}>${icon("bubble", 13)} 프루티거 에어로</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/blocks.html"${cur("blocks")}>${icon("blocks", 13)} 허접한 블록코딩</a></li>`,
      `<li class="tree-sub"><a href="${root}/games/mangle.html"${cur("mangle")}>${icon("mixer", 13)} 자작곡 고문실</a></li>`,
      `<li><span class="tree-group-label">${icon("folder", 12)} PROJECTS</span></li>`,
      `<li class="tree-sub"><a href="${root}/projects/xewnistan.html"${cur("xewnistan")}>${icon("planet", 13)} XEWNISTAN</a></li>`,
      `<li class="tree-sub" id="nav-lustyx"><a id="nav-lustyx-link" href="${root}/projects/lustyx.html"${cur("lustyx")}>${icon("flask", 13)} Lustyx 가이드</a></li>`,
      `<li class="tree-sub" id="nav-lustyx-web"><a href="https://zeun-b174.github.io/Lustyx/" target="_blank" rel="noopener">${icon("globe", 13)} Lustyx 웹사이트</a></li>`,
      `<li class="tree-sub" id="nav-play"><a href="https://zeun-b174.github.io/Lustyx/playground/" target="_blank" rel="noopener">${icon("play", 13)} Lustyx 플레이그라운드</a></li>`,
      `<li><a href="https://github.com/ZEUN-B174" target="_blank" rel="noopener">${icon("github", 13)} GitHub (@ZEUN-B174)</a></li>`
    ].join("");
  }

  function isBirthdayToday() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("bday") === "1") return true;
    const d = new Date();
    // JS getMonth()는 0-indexed: 0=1월, 1=2월, 2=3월
    return d.getMonth() === 2 && d.getDate() === 2;
  }

  function getDaysUntilBirthday() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let next = new Date(now.getFullYear(), 2, 2);
    if (today.getTime() === next.getTime()) return 0;
    if (today > next) {
      next = new Date(now.getFullYear() + 1, 2, 2);
    }
    return Math.round((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  function spawnConfetti(count) {
    const total = count || 42;
    const colors = ["#ff7eb3", "#ffd166", "#7bdff2", "#a29bfe", "#00ff9d", "#ff6b6b"];
    for (let i = 0; i < total; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.background = colors[i % colors.length];
      piece.style.width = `${6 + Math.random() * 7}px`;
      piece.style.height = `${6 + Math.random() * 9}px`;
      piece.style.animationDuration = `${1.9 + Math.random() * 1.8}s`;
      piece.style.animationDelay = `${Math.random() * 0.4}s`;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 4200);
    }
  }

  /* 공용 레트로 Web Audio 효과음 엔진 (자작곡 고문실 제외) */
  let sfxCtx = null;

  function isSfxEnabled() {
    return localStorage.getItem(STORAGE_SFX) !== "off";
  }

  function setSfxBtnContent(btn, enabled) {
    if (!btn) return;
    btn.innerHTML = enabled
      ? `${icon("speaker", 13)} 효과음 ON`
      : `${icon("mute", 13)} 효과음 OFF`;
  }

  function setSfxEnabled(on) {
    localStorage.setItem(STORAGE_SFX, on ? "on" : "off");
    document.querySelectorAll("#sfx-toggle-btn").forEach((b) => setSfxBtnContent(b, on));
  }

  function initSfxToggle(selector) {
    const btn = document.querySelector(selector || "#sfx-toggle-btn");
    if (!btn) return null;
    setSfxBtnContent(btn, isSfxEnabled());
    btn.addEventListener("click", () => {
      const next = !isSfxEnabled();
      setSfxEnabled(next);
      if (next) playSfx("pop");
    });
    return btn;
  }

  function getSfxCtx() {
    try {
      if (!sfxCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        sfxCtx = new AC();
      }
      if (sfxCtx.state === "suspended") sfxCtx.resume().catch(() => {});
      return sfxCtx;
    } catch {
      return null;
    }
  }

  function sfxTone(ctx, freq, endFreq, dur, type, vol, delay) {
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(Math.max(40, freq), t0);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.06, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function playSfx(type, opts) {
    if (!isSfxEnabled()) return;
    const ctx = getSfxCtx();
    if (!ctx) return;
    try {
      const o = opts || {};
      switch (type) {
        case "click":
          sfxTone(ctx, 640, 420, 0.045, "square", 0.032);
          break;
        case "key":
          sfxTone(ctx, 880, 720, 0.03, "triangle", 0.035);
          break;
        case "pop":
          sfxTone(ctx, 420 + Math.random() * 120, 880 + Math.random() * 160, 0.09, "sine", 0.075);
          break;
        case "chime":
        case "bday":
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => sfxTone(ctx, f, f, 0.22, "triangle", 0.055, i * 0.065));
          break;
        case "achievement":
          [587.33, 880, 1174.66].forEach((f, i) => sfxTone(ctx, f, f, 0.24, "square", 0.045, i * 0.08));
          break;
        case "spin": {
          const rpm = Math.min(2000, o.rpm || 200);
          const base = 240 + rpm * 0.42;
          sfxTone(ctx, base, base * 1.45, 0.085, "sawtooth", 0.038);
          break;
        }
        case "poweroff":
          sfxTone(ctx, 520, 68, 0.42, "sawtooth", 0.07);
          sfxTone(ctx, 260, 48, 0.45, "square", 0.035, 0.03);
          break;
        case "poweron":
          sfxTone(ctx, 180, 120, 0.04, "square", 0.05);
          sfxTone(ctx, 140, 560, 0.28, "triangle", 0.06, 0.05);
          break;
        case "breach":
          [660, 440, 290, 160, 95].forEach((f, i) => sfxTone(ctx, f, f * 0.72, 0.14, "sawtooth", 0.055, i * 0.09));
          break;
        case "unlock":
          sfxTone(ctx, 523.25, 523.25, 0.11, "triangle", 0.065, 0);
          sfxTone(ctx, 783.99, 783.99, 0.2, "triangle", 0.07, 0.09);
          break;
        case "error":
          sfxTone(ctx, 320, 300, 0.1, "square", 0.045, 0);
          sfxTone(ctx, 220, 195, 0.18, "square", 0.048, 0.1);
          break;
        case "boing":
          sfxTone(ctx, 280, 620, 0.11, "sine", 0.065);
          break;
        case "knock":
          sfxTone(ctx, 190, 72, 0.075, "triangle", 0.095);
          break;
        case "rock":
          sfxTone(ctx, 1120 + Math.random() * 240, 680, 0.055, "square", 0.038);
          break;
        case "gacha":
          [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, i) => sfxTone(ctx, f, f, 0.3, "triangle", 0.058, i * 0.06));
          break;
        case "mix":
          sfxTone(ctx, 260, 520, 0.1, "sawtooth", 0.035, 0);
          sfxTone(ctx, 380, 660, 0.1, "sawtooth", 0.035, 0.08);
          sfxTone(ctx, 640, 980, 0.14, "sine", 0.06, 0.16);
          break;
        case "magic":
          [698.46, 880, 1046.5, 1396.91].forEach((f, i) => sfxTone(ctx, f, f * 1.02, 0.2, "sine", 0.05, i * 0.045));
          break;
        case "bell":
          sfxTone(ctx, 1318.5, 1318.5, 0.38, "sine", 0.075, 0);
          sfxTone(ctx, 2637, 2637, 0.22, "sine", 0.03, 0);
          break;
        case "fail":
          sfxTone(ctx, 340, 290, 0.14, "triangle", 0.065, 0);
          sfxTone(ctx, 260, 175, 0.26, "triangle", 0.065, 0.14);
          break;
        case "metal":
          sfxTone(ctx, 110, 98, 0.28, "sawtooth", 0.05, 0);
          sfxTone(ctx, 164.81, 146.83, 0.28, "sawtooth", 0.04, 0.01);
          sfxTone(ctx, 66, 55, 0.34, "square", 0.03, 0.02);
          break;
        case "dream":
          [329.63, 493.88, 659.25].forEach((f, i) => sfxTone(ctx, f, f * 1.01, 0.42, "sine", 0.045, i * 0.05));
          break;
        default:
          sfxTone(ctx, 600, 480, 0.04, "triangle", 0.04);
      }
    } catch {
      // ignore audio errors
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => hydrateIcons());
  } else {
    hydrateIcons();
  }

  window.ZeunCommon = {
    STORAGE_DEEPWEB,
    STORAGE_ACH,
    STORAGE_THEME,
    STORAGE_SFX,
    ACH_META,
    icon,
    hydrateIcons,
    setThemeBtnContent,
    initClock,
    initTheme,
    isSfxEnabled,
    setSfxEnabled,
    initSfxToggle,
    playSfx,
    showToast,
    getAchievements,
    unlockAchievement,
    renderAchievements,
    renderDirectoryTree,
    isBirthdayToday,
    getDaysUntilBirthday,
    spawnConfetti
  };
})();
