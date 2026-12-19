import React from 'react';

interface SkillIconProps {
  id: string;
  color?: string;
  fallbackEmoji?: string;
  className?: string;
  active?: boolean;
}

export const SkillIcon: React.FC<SkillIconProps> = ({
  id,
  color = '#38bdf8',
  fallbackEmoji,
  className = 'w-5 h-5 sm:w-6 sm:h-6',
  active = false,
}) => {
  const glowStyle = {
    filter: `drop-shadow(0 0 3px ${color}aa)`,
  };

  const renderIcon = () => {
    switch (id) {
      // ==========================================
      // MELEE & PUNCHES
      // ==========================================
      case 'punch':
        // Videotaper: twin armored fists with cyan impact flash
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="11" width="10" height="12" rx="2" fill="#0d9488" stroke="#2dd4bf" strokeWidth="1.5" />
            <rect x="17" y="11" width="10" height="12" rx="2" fill="#0d9488" stroke="#2dd4bf" strokeWidth="1.5" />
            <path d="M16 6v6M12 9l4 3 4-3M16 15l2 3-4 1 2-4z" stroke="#5eead4" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="16" cy="14" r="2.5" fill="#f0fdfa" />
            <path d="M7 16h6M19 16h6" stroke="#99f6e4" strokeWidth="1.5" />
          </svg>
        );

      case 'knockback_punch':
        // Brute: heavy spiked hydraulic knuckle punching forward with blast ripples
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M4 18h8l3-3h8a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3H15l-3-3H4v-2z" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.5" />
            <path d="M23 13l2-3 2 3M26 18l3-2-1 4M23 23l2 3 2-3" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M25 10c3 3 3 9 0 12M28 8c4 4 4 12 0 16" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
            <circle cx="17" cy="18" r="2" fill="#bfdbfe" />
          </svg>
        );

      case 'titan_punch':
        // Upgrade Titan Cameraman: massive hydraulic power fist
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="6" y="10" width="14" height="13" rx="2.5" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
            <path d="M9 10V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4" stroke="#7dd3fc" strokeWidth="1.5" />
            <rect x="20" y="12" width="6" height="9" rx="1.5" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" />
            <path d="M9 15h8M9 19h8" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="27" cy="16" r="2.5" fill="#e0f2fe" />
          </svg>
        );

      case 'hit':
        // PC Man: circuit-etched cyber fist
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="6" y="9" width="15" height="14" rx="2" fill="#064e3b" stroke="#00f5d4" strokeWidth="1.5" />
            <path d="M10 13h4v6h-4z" fill="#047857" stroke="#34d399" strokeWidth="1" />
            <path d="M14 16h7M18 12v8" stroke="#a7f3d0" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="25" cy="16" r="3" fill="#00f5d4" />
            <path d="M6 16H2M21 9l4-4M21 23l4 4" stroke="#6ee7b7" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'exec_punch':
        // Executioner punch: crimson spiked knuckle
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="7" y="11" width="14" height="12" rx="2" fill="#7f1d1d" stroke="#f87171" strokeWidth="1.5" />
            <path d="M21 13l5-1-2 5 2 5-5-1" fill="#991b1b" stroke="#ef4444" strokeWidth="1.5" />
            <path d="M10 15h8M10 19h8" stroke="#fca5a5" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="14" cy="17" r="2" fill="#fee2e2" />
          </svg>
        );

      case 'utsm_punch':
      case 'injured_speakerman_punch':
        // Speakerman punch: speaker-grille fist with acoustic shockwave
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="6" y="10" width="13" height="13" rx="2" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1.5" />
            <circle cx="12.5" cy="16.5" r="3" fill="#991b1b" stroke="#fca5a5" strokeWidth="1" />
            <path d="M19 12c3 2 3 7 0 9M22 9c5 4 5 11 0 15" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'injured_cannon_strike':
        // Injured TV Man: heavy damaged cannon used as club
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M6 24L22 8l4 4L10 28H6v-4z" fill="#581c87" stroke="#c084fc" strokeWidth="1.5" />
            <path d="M18 6l8 8M14 10l8 8" stroke="#a855f7" strokeWidth="1.2" />
            <path d="M23 5l4-2 1 4M27 11l4 1-2 4" stroke="#e9d5ff" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="26" cy="6" r="2" fill="#f3e8ff" />
          </svg>
        );

      case 'clock_heavy_hit':
        // Clockman: heavy golden fist with Roman numeral dial shockwaves
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="12" stroke="#d97706" strokeWidth="1" strokeDasharray="2 3" opacity="0.6" />
            <rect x="8" y="10" width="12" height="12" rx="2.5" fill="#78350f" stroke="#fbbf24" strokeWidth="1.5" />
            <path d="M11 14h6M11 18h6" stroke="#fde68a" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M20 12l5-1-1 5 3 2-4 3 1 3-4-1" fill="#b45309" stroke="#f59e0b" strokeWidth="1.5" />
            <circle cx="14" cy="16" r="2.5" fill="#fffbeb" />
            <path d="M16 4v2M28 16h-2M16 28v-2M4 16h2" stroke="#fef3c7" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'tv_hand_punch':
        // TV Man mechanical claw fist strike
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="7" y="11" width="12" height="12" rx="2" fill="#581c87" stroke="#a855f7" strokeWidth="1.5" />
            <path d="M19 12l6-2v4l-3 2 3 2v4l-6-2" fill="#7e22ce" stroke="#c084fc" strokeWidth="1.5" />
            <circle cx="13" cy="17" r="2.5" fill="#f3e8ff" />
            <path d="M25 10l3-2M27 16h3M25 22l3 2" stroke="#e9d5ff" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      // ==========================================
      // BLADES, SWORDS, SCYTHES & HAMMERS
      // ==========================================
      case 'tv_sword':
        // Upgrade Titan TV Man: glowing broadsword
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M7 25l4-4M5 27l2-2" stroke="#e9d5ff" strokeWidth="2" strokeLinecap="round" />
            <path d="M8 21l3-1 2 2-1 3-4-4z" fill="#7e22ce" stroke="#a855f7" strokeWidth="1.2" />
            <path d="M12 20L25 7l2 1-1 3-13 13-1-4z" fill="#9333ea" stroke="#c084fc" strokeWidth="1.5" />
            <path d="M14 18L26 6" stroke="#f5d0fe" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M25 7l2-4-4 2" stroke="#e879f9" strokeWidth="1.5" />
          </svg>
        );

      case 'tv_sword_slam':
      case 'tv_hand_slam':
        // Sword / hand slam vertically creating ground-breaking shockwave
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M16 4v16" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M13 16l3 4 3-4" fill="#a855f7" stroke="#f5d0fe" strokeWidth="1.5" />
            <path d="M6 24h20M4 27l6-2 6 3 6-3 6 2" stroke="#e879f9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="20" r="3" fill="#f5d0fe" />
          </svg>
        );

      case 'tv_sword_spin':
      case 'tv_hand_spin':
        // Spinning dual blade cyclone
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M16 6a10 10 0 0 1 10 10l-3-1 1-3" stroke="#c084fc" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M16 26a10 10 0 0 1-10-10l3 1-1 3" stroke="#c084fc" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M11 13l10 6M21 13L11 19" stroke="#f0abfc" strokeWidth="2" strokeLinecap="round" />
            <circle cx="16" cy="16" r="3" fill="#a855f7" stroke="#fdf4ff" strokeWidth="1.2" />
          </svg>
        );

      case 'scythe':
        // Executioner: blood scythe
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M8 27L22 9" stroke="#71717a" strokeWidth="2" strokeLinecap="round" />
            <path d="M22 9c4-4 8-1 6 5-1 3-5 6-10 6 3-2 5-5 4-11z" fill="#dc2626" stroke="#f87171" strokeWidth="1.5" />
            <circle cx="21" cy="10" r="2" fill="#fee2e2" />
            <path d="M12 21l3-1M15 17l3-1" stroke="#ef4444" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        );

      case 'scythe_throwing':
        // Executioner: spinning thrown scythe
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="11" stroke="#991b1b" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.6" />
            <path d="M7 16c0-5 4-9 9-9l-2 4 4-2" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M25 16c0 5-4 9-9 9l2-4-4 2" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="16" cy="16" r="3.5" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.2" />
          </svg>
        );

      case 'scythe_laser':
        // Executioner: holy/cursed cross laser
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M16 4v24M8 12h16" stroke="#fee2e2" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="16" cy="12" r="5" stroke="#ef4444" strokeWidth="1.5" />
            <path d="M16 12l9-7M16 12l-9-7M16 12l9 13M16 12l-9 13" stroke="#f87171" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
            <circle cx="16" cy="12" r="2.5" fill="#f87171" />
          </svg>
        );

      case 'utsm_knife':
      case 'injured_speakerman_knife_stab':
      case 'injured_speakerman_knife_shot':
        // Speakerman: twin combat daggers / throwing knife
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M7 25l6-8 4 1-5 8-5-1z" fill="#991b1b" stroke="#ef4444" strokeWidth="1.2" />
            <path d="M13 17L23 7l2 2-8 10-4-2z" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.4" />
            <path d="M19 7l6-3 3 6-3 1-6-4z" stroke="#fee2e2" strokeWidth="1.2" />
            <line x1="16" y1="14" x2="21" y2="9" stroke="#fff" strokeWidth="1.2" />
          </svg>
        );

      case 'titan_hammer_hit':
        // Titan Cameraman: cyber warhammer strike
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M8 26L20 12" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="17" y="6" width="10" height="9" rx="2" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" transform="rotate(-25 22 10.5)" />
            <path d="M6 25l-2 3 4-1M11 28l-3-1" stroke="#7dd3fc" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M22 5l3-2M27 9l3-1M24 16l3 2" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'titan_hammer_spin':
        // Hammer whirlwind spin
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="10" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M10 16a6 6 0 0 1 10-4l-2 2h4V8l-2 2a8 8 0 0 0-12 6z" fill="#38bdf8" />
            <rect x="18" y="18" width="7" height="6" rx="1.5" fill="#0369a1" stroke="#7dd3fc" strokeWidth="1.2" />
            <circle cx="16" cy="16" r="2.5" fill="#e0f2fe" />
          </svg>
        );

      case 'titan_hammer_throw':
        // Flying warhammer meteor
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M5 27L17 15" stroke="#38bdf8" strokeWidth="2" strokeDasharray="2 2" />
            <path d="M13 19L23 9" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
            <rect x="20" y="5" width="8" height="7" rx="1.5" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.5" />
            <path d="M5 23l5-1M7 27l2-5" stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="24" cy="8.5" r="2" fill="#fff" />
          </svg>
        );

      // ==========================================
      // CANNONS, BLASTERS & LASERS
      // ==========================================
      case 'injured_titan_claw_punch':
        // Injured Titan Camera Man: Detainer mechanical claw strike
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M5 24l7-6" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M12 18l3-9 9-3-3 5-5 1" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 18l9 3 4-5-5-1-3 2" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 7l3-1M22 17l3-1" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="21" y1="8.5" x2="23" y2="15.5" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="21" y1="8.5" x2="23" y2="15.5" stroke="#e0f2fe" strokeWidth="1" strokeLinecap="round" />
            <path d="M26 7l3-2M27 12h3M26 17l3 2" stroke="#7dd3fc" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        );

      case 'injured_titan_dual_laser':
        // Injured Titan Camera Man: triple sky-blue beam (2 shoulders + claw)
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="6" cy="9" r="3.2" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.4" />
            <circle cx="6" cy="16" r="3" fill="#0f172a" stroke="#ef4444" strokeWidth="1.3" />
            <circle cx="6" cy="23" r="3.2" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.4" />
            <path d="M9 9L28 15M9 16H28M9 23L28 17" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
            <path d="M9 9L28 15M9 16H28M9 23L28 17" stroke="#bae6fd" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="27.5" cy="16" r="3" fill="#38bdf8" />
            <circle cx="27.5" cy="16" r="1.4" fill="#ffffff" />
          </svg>
        );

      case 'injured_titan_you_are_mine':
        // YOU'RE MY: claw slam + pinned head double laser roast
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="9" cy="6" r="2.6" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.2" />
            <circle cx="23" cy="6" r="2.6" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.2" />
            <path d="M9 8.5L16 22M23 8.5L16 22" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M9 8.5L16 22M23 8.5L16 22" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
            <path d="M9 17l3 5h8l3-5" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="23" r="4" fill="#991b1b" stroke="#fca5a5" strokeWidth="1.4" />
            <path d="M4 27h24M8 29l3-2M24 29l-3-2" stroke="#f87171" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        );

      case 'injured_titan_energy_shot':
        // Two glowing sky-blue energy orbs from shoulder lasers
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="10" cy="12" r="5.5" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.8" />
            <circle cx="10" cy="12" r="2.2" fill="#e0f2fe" />
            <circle cx="22" cy="20" r="5.5" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.8" />
            <circle cx="22" cy="20" r="2.2" fill="#e0f2fe" />
            <path d="M3 16l4-2M15 24l4-2M14 8l4-2" stroke="#7dd3fc" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        );

      case 'hand_lasers':
        // Videotaper: twin parallel lasers
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="10" width="8" height="4" rx="1" fill="#0f766e" stroke="#2dd4bf" strokeWidth="1.2" />
            <rect x="5" y="18" width="8" height="4" rx="1" fill="#0f766e" stroke="#2dd4bf" strokeWidth="1.2" />
            <path d="M13 12h14M13 20h14" stroke="#5eead4" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="27" cy="12" r="2" fill="#fff" />
            <circle cx="27" cy="20" r="2" fill="#fff" />
          </svg>
        );

      case 'titan_arm_cannon':
        // Titan arm cannon with muzzle explosion
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="12" width="13" height="8" rx="2" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
            <path d="M18 14h3v4h-3z" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1" />
            <path d="M22 16l6-4-2 4 4 1-4 2 2 3-6-3" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1.2" strokeLinejoin="round" />
            <circle cx="23" cy="16" r="2" fill="#fff" />
          </svg>
        );

      case 'injured_cannon_shot':
        // Injured TV Man: massive red cannonball blast
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="13" width="11" height="8" rx="1.5" fill="#4c1d95" stroke="#a855f7" strokeWidth="1.4" />
            <circle cx="23" cy="17" r="6" fill="#dc2626" stroke="#f87171" strokeWidth="1.5" />
            <circle cx="22" cy="16" r="3" fill="#fef08a" />
            <path d="M15 17h2M14 13l2-2M14 21l2 2" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'utsm_blasters':
      case 'injured_speakerman_blasters':
        // Speakerman: quad blasters
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="9" cy="11" r="3" fill="#991b1b" stroke="#ef4444" strokeWidth="1.2" />
            <circle cx="9" cy="21" r="3" fill="#991b1b" stroke="#ef4444" strokeWidth="1.2" />
            <circle cx="21" cy="11" r="3" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.2" />
            <circle cx="21" cy="21" r="3" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.2" />
            <path d="M12 11h6M12 21h6M24 11h4M24 21h4" stroke="#f87171" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );

      case 'clock_yellow_blaster':
        // Clockman yellow stasis blaster
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="13" width="12" height="6" rx="1.5" fill="#713f12" stroke="#facc15" strokeWidth="1.4" />
            <path d="M17 16h11" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M23 11l5 5-5 5" stroke="#eab308" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="27" cy="16" r="2.5" fill="#fff" />
          </svg>
        );

      case 'clock_red_blaster':
        // Clockman heavy red cannon
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="11" width="14" height="10" rx="2" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1.5" />
            <path d="M19 14h8M19 18h8" stroke="#f87171" strokeWidth="2" strokeLinecap="round" />
            <circle cx="27" cy="16" r="3" fill="#fca5a5" />
            <path d="M9 13v6M14 13v6" stroke="#fca5a5" strokeWidth="1.2" />
          </svg>
        );

      case 'clock_green_blaster':
        // Clockman ally green blaster
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="13" width="12" height="6" rx="1.5" fill="#064e3b" stroke="#22c55e" strokeWidth="1.4" />
            <path d="M17 16h10" stroke="#4ade80" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="26" cy="16" r="3" fill="#bbf7d0" stroke="#22c55e" strokeWidth="1.2" />
            <path d="M26 13v6M23 16h6" stroke="#15803d" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        );

      case 'core_laser':
      case 'tv_core_laser':
      case 'utsm_core_laser':
      case 'injured_core_laser':
      case 'injured_speakerman_core_laser':
        // Core laser reactor beam
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="10" cy="16" r="6" fill="#1e1b4b" stroke={color} strokeWidth="1.5" />
            <circle cx="10" cy="16" r="3" fill="#fff" />
            <path d="M16 16h13" stroke={color} strokeWidth="3" strokeLinecap="round" />
            <path d="M16 16h11" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M26 12l4 4-4 4" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      // ==========================================
      // ORBS & PROJECTILES
      // ==========================================
      case 'teal_orbs':
        // Videotaper: 3 teal orbs
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="9" r="4" fill="#0f766e" stroke="#2dd4bf" strokeWidth="1.5" />
            <circle cx="10" cy="21" r="4" fill="#0f766e" stroke="#2dd4bf" strokeWidth="1.5" />
            <circle cx="22" cy="21" r="4" fill="#0f766e" stroke="#2dd4bf" strokeWidth="1.5" />
            <circle cx="16" cy="9" r="1.5" fill="#ccfbf1" />
            <circle cx="10" cy="21" r="1.5" fill="#ccfbf1" />
            <circle cx="22" cy="21" r="1.5" fill="#ccfbf1" />
          </svg>
        );

      case 'blue_orbs':
        // Brute: blue orbs x1.5
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="11" cy="16" r="6" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="1.8" />
            <circle cx="22" cy="16" r="5" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1.6" />
            <path d="M8 14l3-2M19 14l2-2" stroke="#bfdbfe" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="10" cy="15" r="2" fill="#fff" />
            <circle cx="21" cy="15" r="1.5" fill="#fff" />
          </svg>
        );

      case 'titan_shoulder_orbs':
        // Titan Cameraman shoulder orbs
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="10" width="7" height="12" rx="1.5" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.2" />
            <rect x="20" y="10" width="7" height="12" rx="1.5" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.2" />
            <circle cx="8.5" cy="16" r="3" fill="#eab308" stroke="#fef08a" strokeWidth="1.2" />
            <circle cx="23.5" cy="16" r="3" fill="#eab308" stroke="#fef08a" strokeWidth="1.2" />
          </svg>
        );

      case 'tv_core_orb':
        // TV Man void orb
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <ellipse cx="16" cy="16" rx="12" ry="5" stroke="#7e22ce" strokeWidth="1.2" transform="rotate(-20 16 16)" />
            <circle cx="16" cy="16" r="6" fill="#3b0764" stroke="#c084fc" strokeWidth="1.8" />
            <circle cx="16" cy="16" r="2.5" fill="#f5d0fe" />
          </svg>
        );

      case 'clock_shurikens':
        // Clockman golden gear shuriken
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="4" fill="#78350f" stroke="#fbbf24" strokeWidth="1.4" />
            <circle cx="16" cy="16" r="1.5" fill="#fff" />
            <path
              d="M16 3l2 7 6-4-3 7 7 1-7 3 4 6-6-3-2 7-2-7-6 3 4-6-7-3 7-1-3-7 6 4z"
              fill="#d97706"
              stroke="#fde047"
              strokeWidth="1.2"
            />
          </svg>
        );

      // ==========================================
      // FLAME, FIRE & HEAT
      // ==========================================
      case 'titan_flame':
      case 'injured_titan_core_flame':
      case 'blue_flame':
        // Core flame jet
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path
              d="M16 4c3 5 8 9 8 16a8 8 0 0 1-16 0c0-4 3-7 4-10 1 3 3 5 4 5 0-4 0-7 0-11z"
              fill="#0284c7"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <path
              d="M16 12c1.5 2.5 4 4.5 4 8a4 4 0 0 1-8 0c0-2 1.5-3.5 2-5 .5 1.5 1.5 2.5 2 2.5 0-2 0-3.5 0-5.5z"
              fill="#bae6fd"
            />
          </svg>
        );

      // ==========================================
      // SHIELDS, ABSORPTION & DEFENSE
      // ==========================================
      case 'titan_shield':
      case 'injured_shield':
        // High-tech holographic shield
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M16 4l10 4v8c0 7-6 11-10 12-4-1-10-5-10-12V8l10-4z" fill="#0e7490" stroke="#22d3ee" strokeWidth="1.8" />
            <path d="M16 8l6 2.5v5c0 4.5-4 7-6 8-2-1-6-3.5-6-8v-5l6-2.5z" fill="#155e75" stroke="#67e8f9" strokeWidth="1.2" />
            <circle cx="16" cy="15" r="2" fill="#ecfeff" />
          </svg>
        );

      case 'wm_tv_absorb':
      case 'tv_absorb':
        // TV Man emerald absorption vortex
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="11" stroke="#16a34a" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="16" cy="16" r="7" stroke="#4ade80" strokeWidth="1.8" />
            <path d="M16 6a10 10 0 0 1 8 4l-3 1M26 16a10 10 0 0 1-4 8l-1-3M16 26a10 10 0 0 1-8-4l3-1M6 16a10 10 0 0 1 4-8l1 3" stroke="#86efac" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="16" cy="16" r="3" fill="#bbf7d0" />
          </svg>
        );

      case 'injured_titan_absorb':
        // Injured Titan Camera Man cyan Detainer claw absorption vortex
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M7 16c0-5 4-9 9-9s9 4 9 9-4 9-9 9" stroke="#22d3ee" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M16 11c3 0 5 2 5 5s-2 5-5 5" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="16" cy="16" r="3" fill="#0e7490" stroke="#e0f2fe" strokeWidth="1.2" />
            <path d="M6 10l3 3M26 10l-3 3M6 22l3-3M26 22l-3-3" stroke="#67e8f9" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'injured_absorption':
        // Injured TV Man claw absorption vortex
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M7 16c0-5 4-9 9-9s9 4 9 9-4 9-9 9" stroke="#c084fc" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M16 11c3 0 5 2 5 5s-2 5-5 5" stroke="#e879f9" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="16" cy="16" r="3" fill="#581c87" stroke="#f5d0fe" strokeWidth="1.2" />
            <path d="M6 10l3 3M26 10l-3 3M6 22l3-3M26 22l-3-3" stroke="#d8b4fe" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      // ==========================================
      // SCREENS & VISUAL ATTACKS
      // ==========================================
      case 'tv_screen_mode':
        // TV Screen mode switch (RGB split)
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="7" width="22" height="16" rx="2.5" fill="#1e1b4b" stroke="#c084fc" strokeWidth="1.5" />
            <rect x="7" y="9" width="5.5" height="12" fill="#ef4444" />
            <rect x="13.2" y="9" width="5.5" height="12" fill="#f97316" />
            <rect x="19.5" y="9" width="5.5" height="12" fill="#f8fafc" />
            <path d="M12 26l4-3 4 3" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'tv_screen_red':
        // TV Red screen (menacing broadcast)
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="7" width="22" height="16" rx="2.5" fill="#991b1b" stroke="#ef4444" strokeWidth="1.8" />
            <circle cx="12" cy="13" r="2.5" fill="#fee2e2" />
            <circle cx="20" cy="13" r="2.5" fill="#fee2e2" />
            <path d="M11 18h10" stroke="#fee2e2" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M12 26l4-3 4 3" stroke="#ef4444" strokeWidth="1.5" />
          </svg>
        );

      case 'tv_screen_orange':
        // TV Orange screen (burning)
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="7" width="22" height="16" rx="2.5" fill="#c2410c" stroke="#f97316" strokeWidth="1.8" />
            <path d="M16 9c2 3 5 5 5 8a5 5 0 0 1-10 0c0-2 2-4 3-6 1 2 2 3 2 3 0-2 0-3 0-5z" fill="#fed7aa" />
            <path d="M12 26l4-3 4 3" stroke="#ea580c" strokeWidth="1.5" />
          </svg>
        );

      case 'tv_screen_white':
        // TV White screen (EMP paralysis flash)
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="7" width="22" height="16" rx="2.5" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.8" />
            <path d="M17 9l-4 5h5l-3 6" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 26l4-3 4 3" stroke="#94a3b8" strokeWidth="1.5" />
          </svg>
        );

      case 'sound_screen':
        // PC Man sound screen
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="7" width="22" height="16" rx="2" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx="16" cy="15" r="4.5" fill="#0369a1" stroke="#7dd3fc" strokeWidth="1.2" />
            <path d="M7 11c2-2 5-2 7 0M18 11c2-2 5-2 7 0" stroke="#bae6fd" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M12 26l4-3 4 3" stroke="#0284c7" strokeWidth="1.5" />
          </svg>
        );

      // ==========================================
      // SPEED, DASH & MOBILITY
      // ==========================================
      case 'core_dash':
        // Videotaper: core dash chevron
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M6 16l8-8v6h12v4H14v6L6 16z" fill="#059669" stroke="#34d399" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M22 10l4 6-4 6M26 10l4 6-4 6" stroke="#6ee7b7" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'titan_rush':
        // Titan Cameraman rush
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M7 16l8-9v6h12v6H15v6L7 16z" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
            <path d="M3 13l4 3-4 3" stroke="#7dd3fc" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="27" cy="16" r="2.5" fill="#e0f2fe" />
          </svg>
        );

      case 'brute_charge':
        // Brute ramming charge
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M5 9h10l8 7-8 7H5l6-7-6-7z" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.5" />
            <path d="M22 10l5 6-5 6M26 12l4 4-4 4" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'astro_speed':
        // Executioner: Astro warp speed coil
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <ellipse cx="16" cy="16" rx="12" ry="5" stroke="#ef4444" strokeWidth="2" transform="rotate(-30 16 16)" />
            <circle cx="16" cy="16" r="4" fill="#991b1b" stroke="#fca5a5" strokeWidth="1.5" />
            <path d="M5 16h6M21 16h6" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'utsm_jetpack':
      case 'injured_speakerman_rush':
        // Speakerman jetpack / Overloaded Rush
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="7" y="7" width="6" height="13" rx="2" fill="#9a3412" stroke="#ea580c" strokeWidth="1.2" />
            <rect x="19" y="7" width="6" height="13" rx="2" fill="#9a3412" stroke="#ea580c" strokeWidth="1.2" />
            <path d="M10 20l-2 7 4-3-2-4zM22 20l-2 7 4-3-2-4z" fill="#f97316" stroke="#fed7aa" strokeWidth="1" />
            <circle cx="16" cy="13" r="3" fill="#ea580c" stroke="#ffedd5" strokeWidth="1" />
          </svg>
        );

      case 'clock_time_skip':
        // Clockman time skip (fast-forward blink)
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M6 8l9 8-9 8V8zM15 8l9 8-9 8V8z" fill="#b45309" stroke="#fde047" strokeWidth="1.5" strokeLinejoin="round" />
            <line x1="26" y1="8" x2="26" y2="24" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'tv_hand_teleport':
      case 'tv_hand_teleport_fist':
        // TV Man hand teleport through void portal
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <ellipse cx="10" cy="16" rx="4" ry="10" fill="#3b0764" stroke="#c084fc" strokeWidth="1.5" />
            <path d="M11 16h13l3-2v4l-3-2" stroke="#e879f9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="26" cy="16" r="2" fill="#fff" />
          </svg>
        );

      // ==========================================
      // SPECIAL TECH, CYBER, TIME & ASSISTS
      // ==========================================
      case 'brute_videotaper_assist':
        // CCTV camera assist icon
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="6" y="9" width="13" height="9" rx="1.5" fill="#134e4a" stroke="#2dd4bf" strokeWidth="1.5" />
            <path d="M19 11l6-3v10l-6-3" fill="#0f766e" stroke="#5eead4" strokeWidth="1.2" />
            <circle cx="12" cy="13.5" r="2.5" fill="#ccfbf1" />
            <circle cx="7" cy="23" r="1.5" fill="#ef4444" />
            <path d="M10 23h12" stroke="#2dd4bf" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'titan_mode_battle':
        // Mode toggle: enter battle hammer mode
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M9 23L19 13" stroke="#ca8a04" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="16" y="7" width="8" height="7" rx="1.5" fill="#854d0e" stroke="#facc15" strokeWidth="1.5" />
            <path d="M5 11l3-3 3 3M27 21l-3 3-3-3" stroke="#fef08a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'titan_mode_normal':
        // Mode toggle: return to normal mode
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="9" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="5 3" />
            <path d="M12 9l4-3v6zM20 23l-4 3v-6z" fill="#cbd5e1" stroke="#f1f5f9" strokeWidth="1" />
          </svg>
        );

      case 'keyboard':
        // PC Man: keyboard stomp
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="8" width="22" height="16" rx="2" fill="#581c87" stroke="#c084fc" strokeWidth="1.5" />
            <rect x="8" y="11" width="3" height="3" fill="#a855f7" />
            <rect x="13" y="11" width="3" height="3" fill="#a855f7" />
            <rect x="18" y="11" width="3" height="3" fill="#a855f7" />
            <rect x="8" y="16" width="4" height="4" fill="#c084fc" />
            <rect x="14" y="16" width="9" height="4" fill="#e879f9" />
          </svg>
        );

      case 'rtx_5090':
        // PC Man: RTX 5090 dual-fan graphics card
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="9" width="22" height="14" rx="2" fill="#064e3b" stroke="#10b981" strokeWidth="1.5" />
            <circle cx="11.5" cy="16" r="4" fill="#047857" stroke="#6ee7b7" strokeWidth="1.2" />
            <circle cx="20.5" cy="16" r="4" fill="#047857" stroke="#6ee7b7" strokeWidth="1.2" />
            <path d="M11.5 13v6M8.5 16h6M20.5 13v6M17.5 16h6" stroke="#a7f3d0" strokeWidth="1" />
          </svg>
        );

      case 'sound_blast':
      case 'utsm_sound_blast':
      case 'injured_speakerman_sound_blast':
        // Speaker sound blast
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M7 12h5l5-4v16l-5-4H7v-8z" fill="#9f1239" stroke="#f43f5e" strokeWidth="1.4" />
            <path d="M20 11c2 2 2 8 0 10M23 8c4 4 4 12 0 16" stroke="#fda4af" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );

      case 'utsm_spin':
      case 'injured_speakerman_spin':
        // Speakerman spin flight
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="10" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="16" cy="16" r="4" fill="#991b1b" stroke="#fca5a5" strokeWidth="1.2" />
            <path d="M16 6v4M16 22v4M6 16h4M22 16h4" stroke="#fda4af" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );

      case 'clock_time_stop':
        // Clockman Time Stop (pocket watch)
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M14 4h4v3h-4z" fill="#94a3b8" />
            <circle cx="16" cy="17" r="11" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.8" />
            <circle cx="16" cy="17" r="9" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 3" />
            <path d="M16 11v6l4 2" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
            <circle cx="16" cy="17" r="1.5" fill="#f8fafc" />
          </svg>
        );

      case 'clock_self_heal':
        // Clockman self heal / time rewind
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M16 6a10 10 0 1 1-9 5l1-4-4 2" stroke="#22c55e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 11v6l4 2" stroke="#86efac" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M11 20l2-2 2 3 3-5 3 4" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'energy_block':
        // Executioner: Spinning scythe energy block shield
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="12" fill="#450a0a" fillOpacity="0.65" stroke="#ef4444" strokeWidth="1.6" strokeDasharray="5 2.5" />
            <circle cx="16" cy="16" r="8.5" stroke="#fca5a5" strokeWidth="1.2" strokeOpacity="0.85" />
            <path d="M9 11c5-5 13-3 15 3-4-2-9-1-12 2" stroke="#f87171" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M23 21c-5 5-13 3-15-3 4 2 9 1 12-2" stroke="#f87171" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M11 21L21 11" stroke="#fecaca" strokeWidth="2" strokeLinecap="round" />
            <circle cx="16" cy="16" r="2.6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.2" />
          </svg>
        );

      case 'mafia_punch':
        // Semi-Titan Mafia: armored toxic-knuckle brass fist
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="6" y="10" width="14" height="13" rx="2.5" fill="#1e293b" stroke="#84cc16" strokeWidth="1.6" />
            <rect x="9" y="12" width="11" height="4" rx="1" fill="#365314" stroke="#facc15" strokeWidth="1.2" />
            <path d="M10 19h8M20 12l5-2-1 6 3 2-5 3-2-1" stroke="#a3e635" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="24" cy="16" r="2" fill="#ecfccb" />
          </svg>
        );

      case 'mafia_acid_spray':
        // Semi-Titan Mafia: pressurized twin acid spray mist cone
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="3" y="12" width="7" height="8" rx="1.5" fill="#1e293b" stroke="#84cc16" strokeWidth="1.5" />
            <path d="M10 14l17-7v18l-17-7v-4z" fill="#4d7c0f" fillOpacity="0.45" stroke="#a3e635" strokeWidth="1.3" strokeDasharray="3 2" />
            <circle cx="15" cy="16" r="1.6" fill="#d9f99d" />
            <circle cx="20" cy="12" r="1.8" fill="#bef264" />
            <circle cx="21" cy="20" r="1.6" fill="#84cc16" />
            <circle cx="25" cy="16" r="2.1" fill="#ecfccb" />
            <circle cx="26" cy="9" r="1.2" fill="#a3e635" />
            <circle cx="26" cy="23" r="1.2" fill="#a3e635" />
          </svg>
        );

      case 'mafia_acid_shot':
        // Semi-Titan Mafia: dual green acid orbs + bubbling acid puddle
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <ellipse cx="16" cy="25" rx="11" ry="3.2" fill="#365314" stroke="#84cc16" strokeWidth="1.3" />
            <circle cx="10.5" cy="12" r="5" fill="#4d7c0f" stroke="#a3e635" strokeWidth="1.7" />
            <circle cx="10.5" cy="12" r="2" fill="#ecfccb" />
            <circle cx="21.5" cy="14" r="5" fill="#4d7c0f" stroke="#a3e635" strokeWidth="1.7" />
            <circle cx="21.5" cy="14" r="2" fill="#ecfccb" />
            <circle cx="14" cy="24.5" r="1.2" fill="#d9f99d" />
            <circle cx="20" cy="25" r="1" fill="#bef264" />
          </svg>
        );

      case 'mafia_acid_spam':
        // Semi-Titan Mafia: 6-orb rapid acid barrage
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="8" cy="10" r="3.2" fill="#3f6212" stroke="#84cc16" strokeWidth="1.4" />
            <circle cx="16" cy="8.5" r="3.2" fill="#4d7c0f" stroke="#a3e635" strokeWidth="1.4" />
            <circle cx="24" cy="10" r="3.4" fill="#65a30d" stroke="#d9f99d" strokeWidth="1.5" />
            <circle cx="8" cy="21" r="3.2" fill="#3f6212" stroke="#84cc16" strokeWidth="1.4" />
            <circle cx="16" cy="22.5" r="3.2" fill="#4d7c0f" stroke="#a3e635" strokeWidth="1.4" />
            <circle cx="24" cy="21" r="3.4" fill="#65a30d" stroke="#d9f99d" strokeWidth="1.5" />
            <circle cx="24" cy="10" r="1.2" fill="#f7fee7" />
            <circle cx="24" cy="21" r="1.2" fill="#f7fee7" />
            <path d="M4 15.5h23" stroke="#a3e635" strokeWidth="1.2" strokeDasharray="2 3" opacity="0.7" />
          </svg>
        );

      case 'mafia_lasers':
        // Semi-Titan Mafia: twin yellow claw lasers
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M3 10l4-3 3 3-3 3-4-3zM3 22l4-3 3 3-3 3-4-3z" fill="#1e293b" stroke="#facc15" strokeWidth="1.4" />
            <path d="M10 10L28 14M10 22L28 18" stroke="#eab308" strokeWidth="3.2" strokeLinecap="round" opacity="0.65" />
            <path d="M10 10L28 14M10 22L28 18" stroke="#fef9c3" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="27.5" cy="16" r="3.2" fill="#facc15" />
            <circle cx="27.5" cy="16" r="1.4" fill="#ffffff" />
          </svg>
        );

      case 'mafia_spin':
        // Semi-Titan Mafia: 360° toxic acid orb cyclone
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="10.5" stroke="#84cc16" strokeWidth="1.6" strokeDasharray="4 3" />
            <circle cx="16" cy="16" r="4" fill="#365314" stroke="#d9f99d" strokeWidth="1.4" />
            <circle cx="16" cy="5.5" r="2.2" fill="#a3e635" />
            <circle cx="26.5" cy="16" r="2.2" fill="#a3e635" />
            <circle cx="16" cy="26.5" r="2.2" fill="#a3e635" />
            <circle cx="5.5" cy="16" r="2.2" fill="#a3e635" />
            <path d="M9.5 9.5l3 3M22.5 9.5l-3 3M22.5 22.5l-3-3M9.5 22.5l3-3" stroke="#bef264" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'usc_claw':
        // Upgrade Skibidi Scientis: mechanical orange-steel claw strike
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="13" width="9" height="6" rx="1.5" fill="#334155" stroke="#94a3b8" strokeWidth="1.4" />
            <path d="M13 13l9-5 5 2-6 4M13 16h14M13 19l9 5 5-2-6-4" stroke="#fb923c" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="26" cy="16" r="2.2" fill="#fef08a" />
          </svg>
        );

      case 'usc_reflect':
        // Upgrade Skibidi Scientis: speaker projectile stasis & reflect
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="9" width="7" height="14" rx="1.5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.4" />
            <circle cx="7.5" cy="16" r="2" fill="#38bdf8" />
            <path d="M15 8a10 10 0 0 1 0 16" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
            <path d="M19 11a6 6 0 0 1 0 10" stroke="#7dd3fc" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="24" cy="13" r="2.4" fill="#fb923c" stroke="#fef08a" strokeWidth="1" />
            <path d="M21 21h7l-2.5-2.5M28 21l-2.5 2.5" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'usc_laser':
        // Upgrade Skibidi Scientis: 3 golden-orange beams (left/right pods + head eye)
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="7" cy="9" r="3" fill="#422006" stroke="#facc15" strokeWidth="1.5" />
            <circle cx="7" cy="23" r="3" fill="#422006" stroke="#facc15" strokeWidth="1.5" />
            <circle cx="9" cy="16" r="3.4" fill="#7f1d1d" stroke="#fde047" strokeWidth="1.5" />
            <path d="M10 9l18 4.5M12.5 16H28M10 23l18-4.5" stroke="#facc15" strokeWidth="2.8" strokeLinecap="round" opacity="0.7" />
            <path d="M10 9l18 4.5M12.5 16H28M10 23l18-4.5" stroke="#fef9c3" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        );

      case 'usc_sound_blast':
        // Upgrade Skibidi Scientis: red sonic speaker blast corridor
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M4 12h5l6-5v18l-6-5H4v-8z" fill="#1e293b" stroke="#fb7185" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M19 10.5a7.5 7.5 0 0 1 0 11" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M23.5 7a12 12 0 0 1 0 18" stroke="#fecaca" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'usc_mafia_help':
        // Upgrade Skibidi Scientis: summon Semi-Titan Mafia ally
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M7 13h18l-2-5H9l-2 5z" fill="#1e293b" stroke="#84cc16" strokeWidth="1.5" />
            <rect x="4" y="13" width="24" height="2.4" rx="1.2" fill="#84cc16" />
            <circle cx="16" cy="21" r="5.5" fill="#1e293b" stroke="#a3e635" strokeWidth="1.6" />
            <rect x="11.5" y="19" width="3.8" height="2.2" rx="0.6" fill="#0f172a" stroke="#facc15" strokeWidth="0.9" />
            <rect x="16.7" y="19" width="3.8" height="2.2" rx="0.6" fill="#0f172a" stroke="#facc15" strokeWidth="0.9" />
          </svg>
        );

      case 'usc_teleport_hands':
        // Upgrade Skibidi Scientis: portal hand grab + speaker knockback
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <ellipse cx="9" cy="16" rx="5" ry="10" fill="#172554" stroke="#f97316" strokeWidth="1.8" strokeDasharray="3 2" />
            <path d="M11 12l8-2 5 2-4 3M11 16h14M11 20l8 2 5-2-4-3" stroke="#fb923c" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="25" cy="16" r="3" fill="#fef08a" fillOpacity="0.85" />
          </svg>
        );

      case 'gt5_punch':
        // G-T 5.0: heavy armored orange-core power punch
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="5" y="10" width="15" height="12" rx="2.5" fill="#451a03" stroke="#f59e0b" strokeWidth="1.6" />
            <rect x="20" y="12" width="6" height="8" rx="1.5" fill="#ea580c" stroke="#fdba74" strokeWidth="1.5" />
            <path d="M9 14h8M9 18h8" stroke="#fb923c" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="27" cy="16" r="2.5" fill="#fef08a" />
          </svg>
        );

      case 'gt5_head_blasters':
        // G-T 5.0: rapid barrage of 20 orange orbs from head cannons
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="11" width="7" height="4" rx="1" fill="#7c2d12" stroke="#fb923c" strokeWidth="1.3" />
            <rect x="4" y="17" width="7" height="4" rx="1" fill="#7c2d12" stroke="#fb923c" strokeWidth="1.3" />
            <circle cx="16" cy="10" r="2.6" fill="#f97316" stroke="#fed7aa" strokeWidth="1" />
            <circle cx="23" cy="12" r="2.6" fill="#fb923c" stroke="#fef08a" strokeWidth="1" />
            <circle cx="17" cy="16" r="2.8" fill="#ea580c" stroke="#fed7aa" strokeWidth="1" />
            <circle cx="25" cy="16" r="2.4" fill="#facc15" stroke="#ffffff" strokeWidth="1" />
            <circle cx="16" cy="22" r="2.6" fill="#f97316" stroke="#fed7aa" strokeWidth="1" />
            <circle cx="23" cy="20" r="2.6" fill="#fb923c" stroke="#fef08a" strokeWidth="1" />
          </svg>
        );

      case 'gt5_core_shot':
        // G-T 5.0: yellow core orb with purple sparks
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="8.5" stroke="#a855f7" strokeWidth="1.8" strokeDasharray="3 2.5" />
            <circle cx="16" cy="16" r="5.5" fill="#facc15" stroke="#fef08a" strokeWidth="1.5" />
            <circle cx="16" cy="16" r="2.2" fill="#ffffff" />
            <path d="M6 9l4 3M26 9l-4 3M6 23l4-3M26 23l-4-3" stroke="#c084fc" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        );

      case 'gt5_lasers':
      case 'gt5_battle_lasers':
        // G-T 5.0: intense golden laser beams
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="6.5" cy="9" r="3" fill="#713f12" stroke="#facc15" strokeWidth="1.4" />
            <circle cx="6.5" cy="23" r="3" fill="#713f12" stroke="#facc15" strokeWidth="1.4" />
            <path d="M9.5 9L28 14M9.5 23L28 18" stroke="#facc15" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
            <path d="M9.5 9L28 14M9.5 23L28 18" stroke="#fef9c3" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="27.5" cy="16" r="3" fill="#fde047" />
          </svg>
        );

      case 'gt5_shield':
        // G-T 5.0: yellow energy shield (150 HP)
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M16 4l10 4v8c0 7-6 11-10 12-4-1-10-5-10-12V8l10-4z" fill="#713f12" stroke="#facc15" strokeWidth="1.8" />
            <path d="M16 8l6 2.5v5c0 4.5-4 7-6 8-2-1-6-3.5-6-8v-5l6-2.5z" fill="#a16207" stroke="#fef08a" strokeWidth="1.2" />
            <circle cx="16" cy="15" r="2.2" fill="#fef9c3" />
          </svg>
        );

      case 'gt5_detach_arms':
        // G-T 5.0: twin flying detached drone arms firing lasers
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="6" width="11" height="6" rx="2" fill="#451a03" stroke="#fb923c" strokeWidth="1.4" />
            <path d="M15 9h12" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
            <rect x="4" y="20" width="11" height="6" rx="2" fill="#451a03" stroke="#fb923c" strokeWidth="1.4" />
            <path d="M15 23h12" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M8 14l2-2 2 2M8 18l2 2 2-2" stroke="#fde047" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        );

      case 'gt5_mode_battle':
        // G-T 5.0: switch to Battle Mode (dual orange energy blades)
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M7 24L22 6l4 2-15 18-4-2z" fill="#ea580c" stroke="#fdba74" strokeWidth="1.4" />
            <path d="M25 24L10 6 6 8l15 18 4-2z" fill="#f97316" stroke="#fef08a" strokeWidth="1.4" />
            <circle cx="16" cy="16" r="3" fill="#fff7ed" stroke="#f59e0b" strokeWidth="1.3" />
          </svg>
        );

      case 'gt5_mode_normal':
        // G-T 5.0: return to Normal Mode
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="9" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="5 3" />
            <path d="M12 9l4-3v6zM20 23l-4 3v-6z" fill="#fde047" stroke="#fef9c3" strokeWidth="1" />
          </svg>
        );

      case 'gt5_miss_me':
        // G-T 5.0: teleport behind enemy ambush + arm reattach slam
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="11" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3 2.5" />
            <path d="M6 16h8l-3-3M26 16h-8l3 3" stroke="#facc15" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="16" r="3.5" fill="#f97316" stroke="#fef08a" strokeWidth="1.3" />
          </svg>
        );

      case 'gt5_sword':
        // G-T 5.0: glowing orange arm energy blade slash
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="21" width="7" height="6" rx="1.5" fill="#451a03" stroke="#fb923c" strokeWidth="1.3" />
            <path d="M10 22L26 6l2 2-12 16-6-2z" fill="#f97316" stroke="#fed7aa" strokeWidth="1.5" />
            <path d="M13 19L26 6" stroke="#fff7ed" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        );

      case 'gt5_ground_slam':
        // G-T 5.0: grab and double-arm ground slam
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M10 6v12M22 6v12" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" />
            <path d="M7 15l3 4 3-4M19 15l3 4 3-4" fill="#f97316" stroke="#fed7aa" strokeWidth="1.3" />
            <path d="M4 25h24M6 28l5-2 5 3 5-3 5 2" stroke="#facc15" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'gt5_invisibility':
        // G-T 5.0: stealth cloak invisibility
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path
              d="M9 26V14a7 7 0 0 1 14 0v12l-3.5-2.5L16 26l-3.5-2.5L9 26z"
              fill="#334155"
              fillOpacity="0.6"
              stroke="#cbd5e1"
              strokeWidth="1.6"
              strokeDasharray="3 2"
            />
            <circle cx="13.5" cy="14" r="1.5" fill="#fb923c" />
            <circle cx="18.5" cy="14" r="1.5" fill="#fb923c" />
          </svg>
        );

      case 'gt5_shield_bash':
        // G-T 5.0: forward energy shield charge
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M17 5l9 3.5v7c0 6-5 9.5-9 10.5-4-1-9-4.5-9-10.5v-7L17 5z" fill="#a16207" stroke="#facc15" strokeWidth="1.7" />
            <path d="M3 12h6M2 16h8M4 20h5" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );

      case 'drill_punch':
        // Titan Drill Man: twin cone drills spinning with sparks
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M4 10h8l6 6-6 6H4l3-6-3-6z" fill="#c2410c" stroke="#f97316" strokeWidth="1.5" />
            <path d="M18 16l8-4v8l-8-4z" fill="#ea580c" stroke="#fdba74" strokeWidth="1.4" />
            <path d="M26 16l4-2v4l-4-2z" fill="#fff7ed" stroke="#fed7aa" strokeWidth="1" />
            <line x1="8" y1="12" x2="16" y2="18" stroke="#ffedd5" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="12" y1="13" x2="20" y2="17" stroke="#fed7aa" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M25 9l2-2M28 16h3M25 23l2 2" stroke="#fb923c" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'drill_core_beam':
        // Titan Drill Man: red chest beam from circular lens
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="9" cy="16" r="6" fill="#7c2d12" stroke="#ea580c" strokeWidth="1.5" />
            <circle cx="9" cy="16" r="3.2" fill="#ef4444" stroke="#fee2e2" strokeWidth="1" />
            <path d="M15 16h13" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M15 16h11" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M25 12l4 4-4 4" stroke="#fca5a5" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'drill_burrow':
        // Titan Drill Man: spiral drill burrowing downwards into cracked ground
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M11 5h10l-2 6h-6l-2-6z" fill="#ea580c" stroke="#fdba74" strokeWidth="1.3" />
            <path d="M13 11h6l-1.5 5h-3L13 11z" fill="#c2410c" stroke="#f97316" strokeWidth="1.3" />
            <path d="M14.5 16h3L16 21l-1.5-5z" fill="#fed7aa" stroke="#fff7ed" strokeWidth="1" />
            <path d="M4 22h24M6 25l4-1 6 3 6-3 4 1" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M9 18l-3-2M23 18l3-2" stroke="#fb923c" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'drill_fissure':
        // Titan Drill Man: tectonic fissure line with glowing magma crack
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M3 27L10 18l5 4 6-12 8-5" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 27L10 18l5 4 6-12 8-5" stroke="#fef08a" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10 18l-4-3M15 22l-1 5M21 10l3 2" stroke="#f97316" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="10" cy="18" r="2" fill="#ffedd5" />
            <circle cx="21" cy="10" r="2" fill="#ffedd5" />
          </svg>
        );

      case 'wm_tv_sword':
        // Watch Man Of TV Man: purple Doom blade
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M7 25l4-4" stroke="#64748b" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M8.5 18.5l5 5" stroke="#c084fc" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M12 20L25 5l2 2-12 16-3-3z" fill="#7e22ce" stroke="#d8b4fe" strokeWidth="1.5" />
            <path d="M14 18L25 6" stroke="#f3e8ff" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        );

      case 'wm_tv_sweep':
        // Watch Man Of TV Man: glowing purple greatsword slam into floor explosion
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M7 10a13 13 0 0 1 13 13" stroke="#a855f7" strokeWidth="2" strokeDasharray="3 2" />
            <path d="M12 6l12 15-3 2L9 8l3-2z" fill="#9333ea" stroke="#e9d5ff" strokeWidth="1.4" />
            <ellipse cx="19" cy="25" rx="9" ry="3.2" fill="#581c87" stroke="#c084fc" strokeWidth="1.4" />
            <path d="M19 21v-3M14 23l-2-2M24 23l2-2" stroke="#f3e8ff" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'wm_tv_blaster':
        // Watch Man Of TV Man: right-arm purple astro blaster orb
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="3" y="12" width="11" height="8" rx="2" fill="#312e81" stroke="#a855f7" strokeWidth="1.5" />
            <circle cx="22" cy="16" r="6.5" fill="#7e22ce" stroke="#d8b4fe" strokeWidth="1.6" />
            <circle cx="22" cy="16" r="3" fill="#f3e8ff" />
            <path d="M14 16h3" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'wm_tv_core_shot':
        // Watch Man Of TV Man: purple core orb
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="9" fill="#581c87" fillOpacity="0.45" stroke="#a855f7" strokeWidth="1.6" />
            <circle cx="16" cy="16" r="5" fill="#9333ea" stroke="#e9d5ff" strokeWidth="1.4" />
            <circle cx="16" cy="16" r="2" fill="#ffffff" />
            <path d="M6 16h4M22 16h4M16 6v4M16 22v4" stroke="#c084fc" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        );

      case 'wm_tv_shield':
        // Watch Man Of TV Man: purple energy shield (250 HP)
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M16 4l10 4v8c0 7-6 11-10 12-4-1-10-5-10-12V8l10-4z" fill="#581c87" stroke="#c084fc" strokeWidth="1.8" />
            <path d="M16 8l6 2.5v5c0 4.5-4 7-6 8-2-1-6-3.5-6-8v-5l6-2.5z" fill="#7e22ce" stroke="#f3e8ff" strokeWidth="1.2" />
            <circle cx="16" cy="15" r="2.2" fill="#f3e8ff" />
          </svg>
        );

      case 'wm_tv_core_beam':
        // Watch Man Of TV Man: purple core laser beam
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="8" cy="16" r="5.5" fill="#581c87" stroke="#c084fc" strokeWidth="1.6" />
            <circle cx="8" cy="16" r="2.5" fill="#f3e8ff" />
            <path d="M13 16h15" stroke="#a855f7" strokeWidth="5.5" strokeLinecap="round" opacity="0.7" />
            <path d="M13 16h14" stroke="#f3e8ff" strokeWidth="2" strokeLinecap="round" />
            <path d="M24 11l4 5-4 5" stroke="#e9d5ff" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'wm_tv_red_screen':
        // Watch Man Of TV Man: 4 flying red screens
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="6" width="11" height="8" rx="1.2" fill="#991b1b" stroke="#f87171" strokeWidth="1.4" />
            <rect x="17" y="6" width="11" height="8" rx="1.2" fill="#991b1b" stroke="#f87171" strokeWidth="1.4" />
            <rect x="4" y="18" width="11" height="8" rx="1.2" fill="#991b1b" stroke="#f87171" strokeWidth="1.4" />
            <rect x="17" y="18" width="11" height="8" rx="1.2" fill="#991b1b" stroke="#f87171" strokeWidth="1.4" />
            <circle cx="9.5" cy="10" r="1.5" fill="#fecaca" />
            <circle cx="22.5" cy="10" r="1.5" fill="#fecaca" />
            <circle cx="9.5" cy="22" r="1.5" fill="#fecaca" />
            <circle cx="22.5" cy="22" r="1.5" fill="#fecaca" />
          </svg>
        );

      case 'wm_tv_claws':
        // Watch Man Of TV Man: homing purple shoulder claws
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M5 24l4-10-4-7 6 4 3-6 2 8-7 11H5z" fill="#312e81" stroke="#c084fc" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M27 24l-4-10 4-7-6 4-3-6-2 8 7 11h4z" fill="#312e81" stroke="#c084fc" strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="16" cy="22" r="2.5" fill="#a855f7" stroke="#f3e8ff" strokeWidth="1" />
          </svg>
        );

      // ==========================================
      // JEFFREY SKILLS
      // ==========================================
      case 'jeffrey_stomp':
        // Jeffrey: heavy shadow-purple mechanical foot stomp with ground shockwave
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M12 4h8v12l3 4H9l3-4V4z" fill="#1e1b4b" stroke="#c084fc" strokeWidth="1.5" strokeLinejoin="round" />
            <rect x="9" y="17" width="14" height="4" rx="1" fill="#581c87" stroke="#e879f9" strokeWidth="1.4" />
            <ellipse cx="16" cy="25.5" rx="12" ry="3.2" fill="#3b0764" fillOpacity="0.6" stroke="#c084fc" strokeWidth="1.5" />
            <path d="M6 23l-3-2M26 23l3-2M16 10v5" stroke="#f0abfc" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'jeffrey_claw_lasers':
        // Jeffrey: twin void claws firing purple beams with target detonation burst
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M3 8l5-3 3 4-3 3-5-4zM3 24l5-4 3 3-3 4-5-3z" fill="#2e1065" stroke="#c084fc" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M10 9L24 15M10 23L24 17" stroke="#a855f7" strokeWidth="3.4" strokeLinecap="round" opacity="0.7" />
            <path d="M10 9L24 15M10 23L24 17" stroke="#f5d0fe" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M24 9l1.8 4.2L30 13l-3.2 3 3.2 3-4.2-.2L24 23l-1.8-4.2L18 19l3.2-3-3.2-3 4.2.2L24 9z" fill="#d946ef" stroke="#fdf4ff" strokeWidth="1" />
          </svg>
        );

      case 'jeffrey_interference':
        // Jeffrey: glitching Black Dimension rift, glowing white eyes, twin void fists slam
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="3" y="4" width="26" height="24" rx="3" fill="#090314" stroke="#9333ea" strokeWidth="1.5" />
            <path d="M5 10h6M21 8h6M4 21h5M22 23h6" stroke="#d946ef" strokeWidth="1.4" strokeLinecap="round" />
            <ellipse cx="12" cy="11.5" rx="2.3" ry="1.3" fill="#ffffff" />
            <ellipse cx="20" cy="11.5" rx="2.3" ry="1.3" fill="#ffffff" />
            <rect x="7" y="16" width="7" height="7" rx="1.5" fill="#3b0764" stroke="#e879f9" strokeWidth="1.4" />
            <rect x="18" y="16" width="7" height="7" rx="1.5" fill="#3b0764" stroke="#e879f9" strokeWidth="1.4" />
            <path d="M16 18l2 4-4 1 2-5z" fill="#fdf4ff" />
          </svg>
        );

      // ==========================================
      // ASTRO TITAN SPEAKER MAN SKILLS
      // ==========================================
      case 'astro_spear':
        // Astro Titan Speaker Man: glowing crimson barbed Astro spear
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M5 27L13 19" stroke="#52525b" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M10.5 16.5l5 5" stroke="#991b1b" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M13 19l2-5 12-9-9 12-5 2z" fill="#ef4444" stroke="#fecaca" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M12.5 15l2 2M15 19.5l2-2" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M16 16L26 6" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
          </svg>
        );

      case 'astro_blaster':
        // Astro Titan Speaker Man: left-arm crimson cannon blaster orb
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="3" y="11" width="10" height="10" rx="2" fill="#27272a" stroke="#f87171" strokeWidth="1.5" />
            <path d="M13 13l3 1v4l-3 1z" fill="#991b1b" />
            <circle cx="23" cy="16" r="6.5" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.6" />
            <circle cx="23" cy="16" r="3.2" fill="#fef2f2" />
            <circle cx="23" cy="16" r="8.5" stroke="#ef4444" strokeWidth="1" strokeDasharray="3 2" opacity="0.7" />
          </svg>
        );

      case 'astro_air_shot':
        // Astro Titan Speaker Man: spinning Astro back coil + aerial red orb volley
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="11" r="8" fill="#18181b" stroke="#ef4444" strokeWidth="2" />
            <circle cx="16" cy="11" r="5" stroke="#fca5a5" strokeWidth="1.5" strokeDasharray="5 3" />
            <path d="M16 14v8" stroke="#f87171" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2 2" />
            <circle cx="16" cy="24.5" r="4.5" fill="#dc2626" stroke="#fecaca" strokeWidth="1.4" />
            <circle cx="16" cy="24.5" r="1.8" fill="#ffffff" />
            <path d="M6 12l2-4 2 4M22 12l2-4 2 4" stroke="#fca5a5" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'astro_speakers':
        // Astro Titan Speaker Man: twin red sonic speakers scream blast
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="6" width="8" height="20" rx="1.8" fill="#18181b" stroke="#ef4444" strokeWidth="1.5" />
            <circle cx="8" cy="11.5" r="2.3" fill="#dc2626" stroke="#fecaca" strokeWidth="1" />
            <circle cx="8" cy="20.5" r="2.3" fill="#dc2626" stroke="#fecaca" strokeWidth="1" />
            <path d="M16 9a9 9 0 0 1 0 14M20.5 6.5a13 13 0 0 1 0 19M25 4.5a17 17 0 0 1 0 23" stroke="#f87171" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'astro_detach_speakers':
        // Astro Titan Speaker Man: twin detached shoulder speaker drones emitting sonic waves
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="5" width="9" height="9" rx="1.6" fill="#18181b" stroke="#ef4444" strokeWidth="1.4" />
            <circle cx="8.5" cy="9.5" r="2.4" fill="#ef4444" stroke="#fecaca" strokeWidth="1" />
            <path d="M16 6.5a5.5 5.5 0 0 1 0 6M20 5a8 8 0 0 1 0 9" stroke="#fca5a5" strokeWidth="1.6" strokeLinecap="round" />
            <rect x="4" y="18" width="9" height="9" rx="1.6" fill="#18181b" stroke="#ef4444" strokeWidth="1.4" />
            <circle cx="8.5" cy="22.5" r="2.4" fill="#ef4444" stroke="#fecaca" strokeWidth="1" />
            <path d="M16 19.5a5.5 5.5 0 0 1 0 6M20 18a8 8 0 0 1 0 9" stroke="#fca5a5" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        );

      case 'astro_core':
        // Astro Titan Speaker Man: chest cross core red beam
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M9 6v20M3 16h12" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="9" cy="16" r="4.5" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="1.5" />
            <circle cx="9" cy="16" r="2" fill="#ffffff" />
            <path d="M13.5 16h15" stroke="#ef4444" strokeWidth="4.8" strokeLinecap="round" opacity="0.75" />
            <path d="M13.5 16h14" stroke="#fef2f2" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );

      case 'astro_spear_throw':
        // Astro Titan Speaker Man: homing thrown spear streaking to target reticle
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="24" cy="16" r="6" stroke="#fca5a5" strokeWidth="1.3" strokeDasharray="2.5 2" />
            <circle cx="24" cy="16" r="2" fill="#ef4444" />
            <path d="M3 16h13" stroke="#71717a" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M15 11.5v9" stroke="#991b1b" strokeWidth="2" strokeLinecap="round" />
            <path d="M15 13l11 3-11 3v-6z" fill="#ef4444" stroke="#fecaca" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
        );

      case 'astro_drop_kick':
        // Astro Titan Speaker Man: flying titan drop kick boot with crimson speed trails
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M3 10h9M2 15h7M4 20h8" stroke="#f97316" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M10 15l9-3 4 4-4 5H13l-3-6z" fill="#27272a" stroke="#ef4444" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M22 14l5-2v8l-5-2" fill="#dc2626" stroke="#fecaca" strokeWidth="1.3" />
            <path d="M26 9l3-2M28 16h3M26 23l3 2" stroke="#fed7aa" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'astro_executioner':
        // Astro Titan Speaker Man: Executioner cross planted emitting skyward beam + heal glow
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M16 3v25" stroke="#ef4444" strokeWidth="4.2" strokeLinecap="round" opacity="0.65" />
            <path d="M16 3v25" stroke="#fecaca" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M10 18h12M16 14v13" stroke="#991b1b" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M6 27h20" stroke="#7f1d1d" strokeWidth="2" strokeLinecap="round" />
            <path d="M25 8v5M22.5 10.5h5" stroke="#4ade80" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );

      case 'astro_reflect':
        // Astro Titan Speaker Man: red kinetic reflection field capturing & reversing orbs
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M11 6a12 12 0 0 1 0 20" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M15 9a8.5 8.5 0 0 1 0 14" stroke="#fda4af" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="23" cy="12" r="2.8" fill="#dc2626" stroke="#fecaca" strokeWidth="1.1" />
            <path d="M19 21h9l-3-3M28 21l-3 3" stroke="#fca5a5" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'gtx18_punch':
      case 'gtx18_mech_punch':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M7 18l4-7h10l4 5-2 7H10l-3-5z" fill="#3f3f46" stroke="#4ade80" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M11 11v5M16 11v5M21 11v5" stroke="#86efac" strokeWidth="1.4" />
            <path d="M24 9l5-3M26 16h5M24 23l5 3" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'gtx18_pistols':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M4 13h15l2 3H11l-2 6H5l2-6H4v-3z" fill="#3f3f46" stroke="#facc15" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="24" cy="10" r="2.3" fill="#fde047" />
            <circle cx="28" cy="15" r="2.1" fill="#facc15" />
            <circle cx="24" cy="21" r="2" fill="#fde047" />
          </svg>
        );

      case 'gtx18_lasers':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="7" cy="16" r="4" fill="#166534" stroke="#4ade80" strokeWidth="1.6" />
            <path d="M11 10l17-4M11 16h18M11 22l17 4" stroke="#22c55e" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M11 10l17-4M11 16h18M11 22l17 4" stroke="#bbf7d0" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
        );

      case 'gtx18_ram':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M4 11h10M2 16h12M4 21h10" stroke="#86efac" strokeWidth="2" strokeLinecap="round" />
            <path d="M17 6c6 2 10 6 10 10s-4 8-10 10V6z" fill="#14532d" fillOpacity="0.65" stroke="#4ade80" strokeWidth="2" />
          </svg>
        );

      case 'gtx18_shield':
      case 'gtx18_mech_shield':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M16 4l10 4v7c0 6.8-4.4 11.3-10 13-5.6-1.7-10-6.2-10-13V8l10-4z" fill="#14532d" fillOpacity="0.7" stroke="#4ade80" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="16" cy="15" r="3.5" fill="#22c55e" stroke="#dcfce7" strokeWidth="1.2" />
          </svg>
        );

      case 'gtx18_transform':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="9" y="8" width="14" height="16" rx="2" fill="#27272a" stroke="#10b981" strokeWidth="1.8" />
            <circle cx="16" cy="16" r="3.5" fill="#22c55e" stroke="#bbf7d0" strokeWidth="1.2" />
            <path d="M4 12v8M28 12v8M12 4h8M12 28h8" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'gtx18_mech_eye_lasers':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <ellipse cx="10" cy="13" rx="3" ry="2.2" fill="#4ade80" />
            <ellipse cx="10" cy="19" rx="3" ry="2.2" fill="#4ade80" />
            <path d="M13 13l16-3M13 19l16 3" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" />
            <path d="M13 13l16-3M13 19l16 3" stroke="#dcfce7" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
        );

      case 'gtx18_mech_slam':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="11" r="4" fill="#3f3f46" stroke="#4ade80" strokeWidth="1.7" />
            <path d="M9 12l4-4M23 12l-4-4M16 15v9" stroke="#22c55e" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M5 26h22M8 22l3 4M24 22l-3 4" stroke="#86efac" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'gtx18_mech_sprint':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M3 10h9M2 16h11M5 22h8" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" />
            <path d="M15 8l7 5-5 5 6 7M22 13l6-1" stroke="#22c55e" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'gtx18_im_g_man':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="11" fill="#09090b" stroke="#e2e8f0" strokeWidth="2" />
            <circle cx="16" cy="16" r="6" stroke="#facc15" strokeWidth="1.5" strokeDasharray="2 2" />
            <path d="M16 10v6l4 2" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
            <path d="M6 6l20 20" stroke="#94a3b8" strokeWidth="1.3" opacity="0.7" />
          </svg>
        );

      case 'gtx18_destroy':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M5 5l22 22M27 5L5 27" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="16" cy="16" r="6" fill="#09090b" stroke="#22c55e" strokeWidth="2" />
            <circle cx="16" cy="16" r="2.2" fill="#ef4444" />
          </svg>
        );

      // ==========================================
      // SIREN TITAN & GENESIS CORE SKILLS
      // ==========================================
      case 'siren_sword':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M6 26l4-4" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M8 19l5 5" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
            <path d="M11 21L26 5l1.5 2.5L14 23l-3-2z" fill="#dc2626" stroke="#86efac" strokeWidth="1.4" />
            <path d="M13 19L25 6.5" stroke="#fca5a5" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        );

      case 'siren_apocalypse':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="5" fill="#7f1d1d" stroke="#22c55e" strokeWidth="1.8" />
            <circle cx="16" cy="16" r="2" fill="#4ade80" />
            <circle cx="16" cy="16" r="9.5" stroke="#f43f5e" strokeWidth="1.8" strokeDasharray="4 2.5" />
            <circle cx="16" cy="16" r="13.5" stroke="#22c55e" strokeWidth="1.5" strokeDasharray="3 3" />
          </svg>
        );

      case 'siren_genesis_core':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" fill="#052e16" stroke="#22c55e" strokeWidth="1.8" />
            <circle cx="16" cy="16" r="6" fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.4" />
            <circle cx="16" cy="16" r="2.4" fill="#ffffff" />
          </svg>
        );

      case 'siren_genesis_slot':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="6" y="6" width="20" height="20" rx="4" fill="#052e16" stroke="#10b981" strokeWidth="1.6" strokeDasharray="4 2" />
            <circle cx="16" cy="16" r="4" stroke="#34d399" strokeWidth="1.4" />
          </svg>
        );

      case 'siren_power_drain':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="19" cy="11" r="4.5" fill="#475569" stroke="#cbd5e1" strokeWidth="1.4" />
            <path d="M5 24c4-6 8-7 12-7" stroke="#a855f7" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M14 14l4 3-3 4" stroke="#e879f9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7 10v5M4.5 12.5h5" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'siren_blaster':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="3" y="11" width="11" height="10" rx="2" fill="#7f1d1d" stroke="#22c55e" strokeWidth="1.6" />
            <circle cx="22.5" cy="16" r="6" fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.6" />
            <circle cx="22.5" cy="16" r="2.6" fill="#ffffff" />
            <path d="M14 16h3" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'siren_stolen_gt4_laser':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="8" cy="16" r="5" fill="#052e16" stroke="#4ade80" strokeWidth="1.6" />
            <path d="M13 16h16" stroke="#22c55e" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
            <path d="M13 16h15" stroke="#dcfce7" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'siren_stolen_sci_teleport':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <ellipse cx="16" cy="16" rx="10" ry="6" fill="#082f49" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="3 2" />
            <path d="M10 16h12l-3-3M22 16l-3 3" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'siren_stolen_skull_acid':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="9" cy="16" r="4.5" fill="#365314" stroke="#a3e635" strokeWidth="1.6" />
            <circle cx="20" cy="11" r="3" fill="#84cc16" />
            <circle cx="25" cy="17" r="3.4" fill="#a3e635" />
            <circle cx="19" cy="22" r="2.6" fill="#bef264" />
          </svg>
        );

      case 'siren_stolen_passive':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M16 4l3 7h7l-5.5 4.5 2 7L16 18l-6.5 4.5 2-7L6 11h7l3-7z" fill="#581c87" stroke="#c084fc" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="16" cy="15" r="2.5" fill="#4ade80" />
          </svg>
        );

      case 'siren_stolen_tv_absorb':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="10" stroke="#a855f7" strokeWidth="2" strokeDasharray="4 2.5" />
            <circle cx="16" cy="16" r="4.5" fill="#7e22ce" stroke="#e9d5ff" strokeWidth="1.4" />
            <path d="M6 16h4M22 16h4M16 6v4M16 22v4" stroke="#22c55e" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );

      case 'siren_stolen_zombie_fixation':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="12" width="10" height="8" rx="2" fill="#14532d" stroke="#4ade80" strokeWidth="1.6" />
            <path d="M14 16h12" stroke="#4ade80" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="26" cy="16" r="3" fill="#bbf7d0" />
          </svg>
        );

      case 'siren_stolen_sound_blast':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M4 12h5l6-5v18l-6-5H4v-8z" fill="#4c0519" stroke="#f43f5e" strokeWidth="1.6" />
            <path d="M19 10a8 8 0 0 1 0 12M23 7a12 12 0 0 1 0 18" stroke="#fb7185" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'siren_stolen_astro_warp':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M4 11h11M2 16h14M4 21h11" stroke="#fb7185" strokeWidth="2" strokeLinecap="round" />
            <path d="M18 8l10 8-10 8V8z" fill="#be123c" stroke="#fecdd3" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        );

      case 'siren_stolen_titan_fire':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M16 4c4 5 8 9 8 14a8 8 0 1 1-16 0c0-3 2-6 4-8 0 3 2 4 4 4-1-4 0-7 0-10z" fill="#ea580c" stroke="#fed7aa" strokeWidth="1.5" />
            <circle cx="16" cy="19" r="3" fill="#fef08a" />
          </svg>
        );

      case 'siren_stolen_drill_fissure':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M4 26L11 17l5 4 6-11 6-4" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 26L11 17l5 4 6-11 6-4" stroke="#fef08a" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'siren_stolen_gt5_arms':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="6" width="11" height="6" rx="2" fill="#451a03" stroke="#eab308" strokeWidth="1.5" />
            <path d="M15 9h12" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
            <rect x="4" y="20" width="11" height="6" rx="2" fill="#451a03" stroke="#eab308" strokeWidth="1.5" />
            <path d="M15 23h12" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        );

      case 'siren_stolen_clock_heal':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="10.5" fill="#052e16" stroke="#34d399" strokeWidth="1.8" />
            <path d="M16 10v12M10 16h12" stroke="#a7f3d0" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        );

      case 'siren_stolen_jeffrey_void':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="4" y="5" width="24" height="22" rx="3" fill="#090314" stroke="#a855f7" strokeWidth="1.8" />
            <ellipse cx="12" cy="14" rx="2.3" ry="1.4" fill="#ffffff" />
            <ellipse cx="20" cy="14" rx="2.3" ry="1.4" fill="#ffffff" />
            <path d="M10 21h12" stroke="#e879f9" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        );

      case 'diego_punch':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M5 17l7-6 8 2 6-3-3 8-8 3-5 4-5-8z" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M21 10l6-3M23 14l5-1M22 18l4 2" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );

      case 'diego_dash':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M3 12h11M2 16h14M5 20h10" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
            <path d="M17 8l11 8-11 8v-5l5-3-5-3V8z" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        );

      case 'diego_spin':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="10.5" stroke="#facc15" strokeWidth="2" strokeDasharray="7 4" />
            <path d="M16 5l4 4-4 1M16 27l-4-4 4-1" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="16" r="4" fill="#3b82f6" stroke="#93c5fd" strokeWidth="1.4" />
          </svg>
        );

      case 'diego_leap':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M6 25C8 14 14 8 24 6" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="4 3" />
            <circle cx="23" cy="8" r="4.5" fill="#1d4ed8" stroke="#bae6fd" strokeWidth="1.6" />
            <path d="M16 21l11 5" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );

      case 'diego_dropkick':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M4 21l10-6 12-6" stroke="#fb923c" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M23 6l5 3-2 5" stroke="#fed7aa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 13h7M3 17h6" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );

      case 'diego_finisher':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="11" fill="#450a0a" stroke="#ef4444" strokeWidth="2" />
            <path d="M8 10l8 6-8 6M24 10l-8 6 8 6" stroke="#fca5a5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="16" r="3" fill="#dc2626" />
          </svg>
        );

      case 'magnet_punch':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M6 17l7-6 7 2 5-3-2 8-8 3-4 4-5-8z" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M18 11l6-2-2 8-5 2 1-8z" fill="#dc2626" />
            <path d="M26 9c-2 2-2 5 0 7M29 7c-3 3-3 8 0 11" stroke="#f87171" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        );

      case 'magnet_force':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <path d="M9 8v9a7 7 0 0 0 14 0V8" stroke="#94a3b8" strokeWidth="5.5" strokeLinecap="butt" />
            <path d="M9 8v9a7 7 0 0 0 7 7" stroke="#2563eb" strokeWidth="4.2" strokeLinecap="butt" />
            <path d="M23 8v9a7 7 0 0 1-7 7" stroke="#dc2626" strokeWidth="4.2" strokeLinecap="butt" />
            <path d="M6.8 8h4.4M20.8 8h4.4" stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M13 13l-2-2m8 2l2-2M16 11v-3" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );

      case 'magnet_laser':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <rect x="3" y="12" width="8" height="8" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.4" />
            <path d="M11 14h18" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
            <path d="M11 18h18" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
            <path d="M25 11l-4 5 4 5M19 12l-3 4 3 4" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'magnet_core_laser':
        return (
          <svg viewBox="0 0 32 32" className={className} style={glowStyle} fill="none">
            <circle cx="16" cy="16" r="10.5" fill="#0f172a" stroke="#64748b" strokeWidth="1.8" />
            <path d="M16 6.5a9.5 9.5 0 0 0 0 19z" fill="#2563eb" />
            <path d="M16 6.5a9.5 9.5 0 0 1 0 19z" fill="#dc2626" />
            <path d="M16 6.5l1.5 3.5-3 3 3 3-3 3 3 3-1.5 3.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      default:
        // Graceful fallback: high-contrast emoji if no SVG match
        return <span className="text-base sm:text-lg leading-none">{fallbackEmoji ?? '⚔️'}</span>;
    }
  };

  return (
    <div
      className={`skill-icon-root relative flex items-center justify-center select-none ${
        active ? 'animate-pulse scale-105' : ''
      }`}
    >
      {renderIcon()}
    </div>
  );
};
