/**
 * Historical party colors for Weimar Republic elections.
 *
 * Color choices are based on standard historical conventions used in
 * German electoral history scholarship and Wikipedia's Weimar-era
 * election articles. See docs/party-colors.md for full sourcing.
 */
export const PARTY_COLORS = {
  SPD:      '#E3000F', // Social Democratic Party — traditional red
  KPD:      '#BE0000', // Communist Party — darker red, distinct from SPD
  NSDAP:    '#8B4513', // Nazi Party — brown (Braunhemd / brownshirt association)
  DNVP:     '#00008B', // German National People's Party — conservative dark blue
  Zentrum:  '#1C1C1C', // Centre Party — traditional black
  BVP:      '#3D3D3D', // Bavarian People's Party — dark grey (sister party to Zentrum)
  DVP:      '#DAA520', // German People's Party — gold/yellow
  DSP:      '#FFD700', // German State Party (formerly DDP) — lighter gold
  WP:       '#6B8E23', // Economics Party (Wirtschaftspartei) — olive green
  CSVD:     '#4682B4', // Christian Social People's Service — steel blue
  Landvolk: '#8FBC8F', // German Rural People's Party (Deutsches Landvolk) — muted green
  KVP:      '#2F4F8F', // Conservative People's Party (Konservative Volkspartei) — medium blue
  DBP:      '#9ACD32', // German Peasants' Party (Deutsche Bauernpartei) — yellow-green
  Landbund: '#556B2F', // Rural League (Landbund) — dark olive green
  DHP:          '#708090', // German-Hanoverian Party (Deutsch-Hannoversche Partei) — slate grey
  WuerttBauern: '#5D8A5E', // Württemberg Farmers and Wine Growers' League — muted green
  Kampffront:   '#00008B', // Combat Front Black-White-Red (DNVP-led) — same as DNVP
  Koalition1933:'#6080A0', // 1933 Coalition List (DVP/CSVD/DBP/DHP) — neutral steel blue
  Sonstige:     '#AAAAAA', // Other / miscellaneous parties — neutral grey
}

/**
 * Full party names for display in tooltips and legends.
 */
export const PARTY_NAMES = {
  SPD:      'Social Democratic Party (SPD)',
  KPD:      'Communist Party (KPD)',
  NSDAP:    'Nazi Party (NSDAP)',
  DNVP:     'German National People\'s Party (DNVP)',
  Zentrum:  'Centre Party (Zentrum)',
  BVP:      'Bavarian People\'s Party (BVP)',
  DVP:      'German People\'s Party (DVP)',
  DSP:      'German State Party (DSP)',
  WP:       'Economics Party (WP)',
  CSVD:     'Christian Social People\'s Service (CSVD)',
  Landvolk: 'German Rural People\'s Party (Deutsches Landvolk)',
  KVP:      'Conservative People\'s Party (Konservative Volkspartei)',
  DBP:      'German Peasants\' Party (Deutsche Bauernpartei)',
  Landbund: 'Rural League (Landbund)',
  DHP:          'German-Hanoverian Party (Deutsch-Hannoversche Partei)',
  WuerttBauern: 'Württemberg Farmers and Wine Growers\' League (WBW)',
  Kampffront:   'Combat Front Black-White-Red (Kampffront Schwarz-Weiß-Rot)',
  Koalition1933:'Coalition List (DVP / CSVD / DBP / DHP)',
  Sonstige:     'Other parties',
}
