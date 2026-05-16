export const STORY_EVENTS = {
  bcci_ipl_final: {
    key: 'bcci_ipl_final',
    name: 'BCCI announces IPL Final tickets',
    source: '@BCCI social channels',
    headline: 'IPL Final tickets go live tonight at 8 PM',
    impact: 1,
    signalLeadTicks: 7,
    floodTick: 12,
    peakUsers: 1850000,
    peakRequests: 92000,
    signalBoost: { trend_score: 96, mention_velocity: 12800, sentiment_score: 91, event_relevance: 98 },
    timeline: [
      'BCCI announcement posted',
      'Social mentions rise before users arrive',
      'CAPA detects abnormal signal velocity',
      'ML predicts booking surge',
      'CAPA scales early',
      'Traffic flood reaches ticket portal',
      'Traditional autoscaler reacts after overload'
    ]
  },
  virat_instagram: {
    key: 'virat_instagram',
    name: 'Virat Kohli Instagram post',
    source: 'Instagram',
    headline: 'See you at the final. Tickets are open.',
    impact: 0.9,
    signalLeadTicks: 6,
    floodTick: 11,
    peakUsers: 1320000,
    peakRequests: 71000,
    signalBoost: { trend_score: 93, mention_velocity: 10400, sentiment_score: 94, event_relevance: 89 }
  },
  dhoni_rumor: {
    key: 'dhoni_rumor',
    name: 'Dhoni retirement rumor',
    source: 'Breaking fan accounts',
    headline: 'Possible final match appearance drives demand',
    impact: 0.82,
    signalLeadTicks: 6,
    floodTick: 12,
    peakUsers: 1180000,
    peakRequests: 63000,
    signalBoost: { trend_score: 88, mention_velocity: 9200, sentiment_score: 86, event_relevance: 85 }
  },
  flash_ticket_sale: {
    key: 'flash_ticket_sale',
    name: 'Flash ticket sale',
    source: 'Ticket partner push',
    headline: 'Only 20 minutes: lower stand tickets released',
    impact: 0.76,
    signalLeadTicks: 4,
    floodTick: 8,
    peakUsers: 980000,
    peakRequests: 58000,
    signalBoost: { trend_score: 85, mention_velocity: 7800, sentiment_score: 78, event_relevance: 91 }
  },
  sports_news: {
    key: 'sports_news',
    name: 'Breaking sports news',
    source: 'Sports media',
    headline: 'Final venue changed, tickets re-opened',
    impact: 0.68,
    signalLeadTicks: 5,
    floodTick: 10,
    peakUsers: 820000,
    peakRequests: 43000,
    signalBoost: { trend_score: 81, mention_velocity: 6100, sentiment_score: 67, event_relevance: 87 }
  },
  celebrity_tweet: {
    key: 'celebrity_tweet',
    name: 'Celebrity tweet',
    source: 'X / Twitter',
    headline: 'Who is coming to the final with me?',
    impact: 0.7,
    signalLeadTicks: 5,
    floodTick: 10,
    peakUsers: 870000,
    peakRequests: 47000,
    signalBoost: { trend_score: 83, mention_velocity: 6700, sentiment_score: 88, event_relevance: 82 }
  }
};

export const BLACK_SWAN_EVENTS = STORY_EVENTS;

export const MATCHES = [
  {
    id: 'final',
    title: 'IPL Final 2026',
    teams: ['RCB', 'CSK'],
    stadium: 'Narendra Modi Stadium',
    city: 'Ahmedabad',
    date: 'Tonight, 8:00 PM',
    price: '₹3,499',
    availableSeats: 18420,
    demand: 'High'
  },
  {
    id: 'qualifier',
    title: 'Qualifier 2',
    teams: ['MI', 'KKR'],
    stadium: 'Eden Gardens',
    city: 'Kolkata',
    date: 'Tomorrow, 7:30 PM',
    price: '₹2,199',
    availableSeats: 32150,
    demand: 'Stable'
  },
  {
    id: 'eliminator',
    title: 'Eliminator',
    teams: ['SRH', 'RR'],
    stadium: 'Wankhede Stadium',
    city: 'Mumbai',
    date: 'Sunday, 7:30 PM',
    price: '₹1,899',
    availableSeats: 41500,
    demand: 'Normal'
  }
];
