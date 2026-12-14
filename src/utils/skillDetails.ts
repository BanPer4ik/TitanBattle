export interface SkillMeta {
  englishName: string;
  damage: string;
}

export const SKILL_DETAILS: Record<string, SkillMeta> = {
  // Videotaper
  punch: { englishName: 'Punch', damage: '25 DMG' },
  hand_lasers: { englishName: 'Hand Lasers', damage: '50 DPS' },
  teal_orbs: { englishName: 'Teal Orbs', damage: '75 DMG' },
  core_dash: { englishName: 'Core Dash', damage: '30 DMG' },

  // Brute
  knockback_punch: { englishName: 'Knockback Punch', damage: '45 DMG' },
  blue_orbs: { englishName: 'Blue Orbs', damage: '112.5 DMG' },
  blue_flame: { englishName: 'Blue Core Flame', damage: '60 DPS' },
  brute_charge: { englishName: 'Power Charge', damage: '70 DMG' },
  brute_videotaper_assist: { englishName: 'Videotaper Assist', damage: '220 DMG' },

  // Titan Camera Man (Normal)
  titan_punch: { englishName: 'Titan Punch', damage: '50 DMG' },
  titan_arm_cannon: { englishName: 'Arm Cannon', damage: '100 DMG' },
  titan_flame: { englishName: 'Core Flame', damage: '55 DPS' },
  titan_shield: { englishName: 'Energy Shield', damage: '100 HP Shield' },
  titan_rush: { englishName: 'Flight Rush', damage: 'Speed +70%' },
  titan_mode_battle: { englishName: 'Battle Mode', damage: 'Defense +35%' },

  // Titan Camera Man (Battle)
  titan_hammer_hit: { englishName: 'Hammer Strike', damage: '100 DMG' },
  titan_hammer_spin: { englishName: 'Hammer Spin', damage: '75 DPS' },
  titan_hammer_throw: { englishName: 'Hammer Throw', damage: '200 DMG' },
  titan_shoulder_orbs: { englishName: 'Shoulder Cannons', damage: '2 × 35 DMG' },
  titan_mode_normal: { englishName: 'Normal Mode', damage: 'Stance Switch' },

  // Injured Titan Camera Man
  injured_titan_claw_punch: { englishName: 'Claw Strike', damage: '75 DMG' },
  injured_titan_dual_laser: { englishName: 'Dual Lasers', damage: '70 DPS' },
  injured_titan_you_are_mine: { englishName: "YOU'RE MINE", damage: '150 DPS + Throw' },
  injured_titan_core_flame: { englishName: 'Core Flame', damage: '55 DPS' },
  injured_titan_absorb: { englishName: 'Absorption', damage: 'Absorb Lasers' },
  injured_titan_energy_shot: { englishName: 'Energy Blast', damage: '2 × 100 DMG' },

  // PC Man
  hit: { englishName: 'Cyber Fist', damage: '35 DMG' },
  core_laser: { englishName: 'Core Laser', damage: '80 DPS' },
  keyboard: { englishName: 'Keyboard Stomp', damage: '400 DMG' },
  sound_screen: { englishName: 'Sound Screen', damage: '30 DPS' },
  rtx_5090: { englishName: 'RTX 5090 Boost', damage: 'Speed 2×' },

  // Executioner
  scythe: { englishName: 'Scythe Slash', damage: '70 DMG' },
  scythe_throwing: { englishName: 'Scythe Throw', damage: '30 DPS' },
  scythe_laser: { englishName: 'Cross Laser', damage: '100 DPS' },
  sound_blast: { englishName: 'Sound Blast', damage: '50 DMG' },
  astro_speed: { englishName: 'Astro Speed', damage: 'Speed +50%' },
  energy_block: { englishName: 'Energy Block', damage: 'Reflect Orbs' },
  exec_punch: { englishName: 'Punch', damage: '25 DMG' },

  // TV Man
  tv_sword: { englishName: 'Sword Slash', damage: '85 DMG' },
  tv_sword_slam: { englishName: 'Ground Slam', damage: '150 DMG' },
  tv_sword_spin: { englishName: 'Sword Vortex', damage: '100 DPS' },
  tv_screen_mode: { englishName: 'Screen Mode', damage: 'Mode Switch' },
  tv_screen_red: { englishName: 'Red Screen', damage: '37.5 DPS' },
  tv_screen_orange: { englishName: 'Orange Screen', damage: '15 DPS + Burn' },
  tv_screen_white: { englishName: 'White Screen', damage: '5 DPS + Stun' },
  tv_core_laser: { englishName: 'Core Laser', damage: '200 DPS' },
  tv_core_orb: { englishName: 'Core Orb', damage: '125 DMG' },
  tv_hand_teleport: { englishName: 'Hand Teleport', damage: '100 DMG' },
  tv_hand_punch: { englishName: 'Fist Strike', damage: '45 DMG' },
  tv_hand_slam: { englishName: 'Fist Slam', damage: '85 DMG' },
  tv_hand_spin: { englishName: 'Fist Spin', damage: '50 DPS' },
  tv_hand_teleport_fist: { englishName: 'Teleport Fist', damage: '55 DMG' },
  tv_absorb: { englishName: 'Core Absorption', damage: 'Heal from Lasers' },
  tv_core_charge: { englishName: 'Core Overcharge', damage: '2× Damage (10s)' },

  // Injured TV Man
  injured_cannon_strike: { englishName: 'Cannon Strike', damage: '55 DMG' },
  injured_cannon_shot: { englishName: 'Cannon Blast', damage: '300 DMG' },
  injured_absorption: { englishName: 'Absorption Claw', damage: 'Absorb & Return' },
  injured_core_laser: { englishName: 'Core Laser', damage: '150 DPS' },
  injured_shield: { englishName: 'Force Shield', damage: '125 HP Shield' },

  // Speaker Man
  utsm_punch: { englishName: 'Punch', damage: '35 DMG' },
  utsm_knife: { englishName: 'Knife Thrust', damage: '125 + 15 DPS' },
  utsm_core_laser: { englishName: 'Core Laser', damage: '40 DPS' },
  utsm_sound_blast: { englishName: 'Sound Blast', damage: '50 DPS' },
  utsm_blasters: { englishName: 'Blasters', damage: '4 × 25 DMG' },
  utsm_spin: { englishName: 'Spin Burst', damage: '60 DPS' },
  utsm_jetpack: { englishName: 'Jetpack', damage: 'Speed +70%' },

  // Injured Overloaded Speaker Man
  injured_speakerman_punch: { englishName: 'Heavy Punch', damage: '92 DMG' },
  injured_speakerman_knife_stab: { englishName: 'Eye Knife Stab', damage: '288 + 16 DPS' },
  injured_speakerman_core_laser: { englishName: 'Core Laser', damage: '345 DPS' },
  injured_speakerman_sound_blast: { englishName: 'Overload Sound', damage: '575 DMG' },
  injured_speakerman_blasters: { englishName: 'Dual Blasters', damage: '10 × 81 DMG' },
  injured_speakerman_spin: { englishName: 'Global Spin', damage: '300 DPS' },
  injured_speakerman_rush: { englishName: 'Rush Bombardment', damage: '35 × 58 DMG' },
  injured_speakerman_knife_shot: { englishName: 'Knife Throw', damage: '288 DMG' },

  // Clock Man
  clock_heavy_hit: { englishName: 'Heavy Strike', damage: '250 DMG' },
  clock_time_stop: { englishName: 'Time Stop', damage: 'Freeze All (7s)' },
  clock_yellow_blaster: { englishName: 'Time Blaster', damage: '75 DMG + 3s Stun' },
  clock_red_blaster: { englishName: 'Red Blaster', damage: '150 DMG' },
  clock_green_blaster: { englishName: 'Temporal Ally', damage: 'Summon Ally (10s)' },
  clock_shurikens: { englishName: 'Time Shurikens', damage: '3 × 17.5 DPS' },
  clock_time_skip: { englishName: 'Time Skip', damage: 'Teleport' },
  clock_self_heal: { englishName: 'Rewind Heal', damage: 'Heal 100 HP' },

  // Mafia
  mafia_punch: { englishName: 'Punch', damage: '30 DMG' },
  mafia_acid_spray: { englishName: 'Acid Spray', damage: '70 DPS' },
  mafia_acid_shot: { englishName: 'Acid Shot', damage: '2 × 45 DMG + Pool' },
  mafia_acid_spam: { englishName: 'Acid Barrage', damage: '6 × 45 DMG + Pools' },
  mafia_lasers: { englishName: 'Claw Lasers', damage: '70 DPS' },
  mafia_spin: { englishName: 'Acid Spin', damage: '12 × 35 DMG' },

  // Upgrade Scientist
  usc_claw: { englishName: 'Claw Strike', damage: '142.5 DMG' },
  usc_reflect: { englishName: 'Deflect Zone', damage: '1.5× Damage Return' },
  usc_laser: { englishName: 'Triple Laser', damage: '270 DPS' },
  usc_sound_blast: { englishName: 'Speaker Shockwave', damage: '345 DMG' },
  usc_mafia_help: { englishName: 'Call Mafia', damage: 'Summon (250 HP)' },
  usc_teleport_hands: { englishName: 'Teleport Hands', damage: '675 DMG' },

  // G-T 5.0 (Normal)
  gt5_punch: { englishName: 'Heavy Fist', damage: '130 DMG' },
  gt5_head_blasters: { englishName: 'Head Blasters', damage: '20 × 6 DMG' },
  gt5_core_shot: { englishName: 'Core Blast', damage: '100 DMG + 2s Stun' },
  gt5_lasers: { englishName: 'Laser Cannons', damage: '400 DPS' },
  gt5_shield: { englishName: 'Energy Shield', damage: '150 HP Shield' },
  gt5_detach_arms: { englishName: 'Detach Arms', damage: '2 × 200 DPS Drones' },
  gt5_mode_battle: { englishName: 'Battle Mode', damage: 'Stance Switch' },
  gt5_miss_me: { englishName: 'Surprise Attack', damage: '1100 DMG Combo' },

  // G-T 5.0 (Battle Mode)
  gt5_sword: { englishName: 'Orange Blade', damage: '200 DMG' },
  gt5_ground_slam: { englishName: 'Ground Slam', damage: '200 + 400 DMG' },
  gt5_invisibility: { englishName: 'Camouflage', damage: 'Stealth (10s)' },
  gt5_battle_lasers: { englishName: 'Shoulder Lasers', damage: '200 DPS' },
  gt5_shield_bash: { englishName: 'Shield Rush', damage: '200 DMG' },
  gt5_mode_normal: { englishName: 'Normal Mode', damage: 'Stance Switch' },

  // Semi-Titan Drill Man
  drill_punch: { englishName: 'Drill Barrage', damage: '20 / 0.1s (0.3s)' },
  drill_core_beam: { englishName: 'Core Beam', damage: '200 DPS (1.0s)' },
  drill_burrow: { englishName: 'Burrow Dig', damage: 'Stealth + 20 DPS (5s)' },
  drill_fissure: { englishName: 'Map Fissure', damage: '10 DPS (15s)' },

  // Watch Man Of TV Man
  wm_tv_sword: { englishName: 'Doom Blade', damage: '375 DMG' },
  wm_tv_sweep: { englishName: 'Purple Greatsword Slam', damage: '900 DMG (2.0s)' },
  wm_tv_blaster: { englishName: 'Astro Blaster', damage: '1050 DMG' },
  wm_tv_core_shot: { englishName: 'Core Orb', damage: '75 DMG' },
  wm_tv_shield: { englishName: 'Purple Shield', damage: '250 HP Shield' },
  wm_tv_core_beam: { englishName: 'Core Beam', damage: '262.5 DPS (5.0s)' },
  wm_tv_red_screen: { englishName: 'Red Screens', damage: '75 DPS All (7.0s)' },
  wm_tv_claws: { englishName: 'Homing Claws', damage: '450 DMG' },
  wm_tv_absorb: { englishName: 'Core Absorption', damage: 'Heal from Lasers' },

  // Jeffrey
  jeffrey_stomp: { englishName: 'Void Stomp', damage: '700 AoE DMG' },
  jeffrey_claw_lasers: { englishName: 'Claw Lasers', damage: '400 DPS + Explosions' },
  jeffrey_interference: { englishName: 'Black Dimension', damage: '2000 DMG Slam + 1.5× Void' },

  // Astro Titan Speaker Man
  astro_spear: { englishName: 'Astro Spear', damage: '95 DMG' },
  astro_blaster: { englishName: 'Red Orb Blaster', damage: '750 DMG + 2s Blind' },
  astro_air_shot: { englishName: 'Aerial Coil Shot', damage: '750 DMG + Root' },
  astro_speakers: { englishName: 'Overload Speakers', damage: '1.5× Sound Blast' },
  astro_detach_speakers: { englishName: 'Detach Speakers', damage: '2 × 80 DPS (100 HP)' },
  astro_core: { englishName: 'Astro Core Beam', damage: '100 DPS (6s)' },
  astro_spear_throw: { englishName: 'Spear Throw', damage: '300 DMG (100% Hit)' },
  astro_drop_kick: { englishName: 'Drop Kick', damage: '150 DMG + 2s Stun' },
  astro_executioner: { englishName: 'Summon Executioner', damage: 'Ally 250 HP + 10 HP/s' },
  astro_reflect: { englishName: 'Energy Reflect', damage: 'Reflect Attacks' },

  // G-T X18 (Form 1 & Mech)
  gtx18_punch: { englishName: 'Heavy Punch', damage: '400 DMG' },
  gtx18_pistols: { englishName: 'Dual Pistols', damage: '20 × 3 DMG' },
  gtx18_lasers: { englishName: 'Green Laser Barrage', damage: '80 DPS (5s)' },
  gtx18_ram: { englishName: 'Shield Ram', damage: '75 DMG' },
  gtx18_shield: { englishName: 'Green Energy Shield', damage: '200 HP Shield' },
  gtx18_transform: { englishName: 'Mech Transformation', damage: '925 HP Form' },
  gtx18_mech_punch: { englishName: 'Mech Punch', damage: '100 DMG' },
  gtx18_mech_eye_lasers: { englishName: 'Eye Lasers', damage: '40 DPS (∞)' },
  gtx18_mech_slam: { englishName: 'Head Slam', damage: '225 DMG' },
  gtx18_mech_shield: { englishName: 'Green Energy Shield', damage: '200 HP Shield' },
  gtx18_mech_sprint: { englishName: 'Combat Sprint', damage: '+50% SPD / 45 DMG' },
  gtx18_im_g_man: { englishName: 'IM G MAN', damage: '300 DPS (10s) → Clockman' },
  gtx18_destroy: { englishName: 'Destroy', damage: '600 DMG Cutscene' },
};

export function getSkillEnglishName(skillId: string, fallbackName: string): string {
  return SKILL_DETAILS[skillId]?.englishName || fallbackName;
}

export function getSkillDamage(skillId: string): string | undefined {
  return SKILL_DETAILS[skillId]?.damage;
}
