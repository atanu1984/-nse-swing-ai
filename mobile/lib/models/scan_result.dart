class ScanResult {
  final int id;
  final String symbol;
  final String companyName;
  final String sector;
  final String marketCapCategory;
  final String scanDate;
  final double overallScore;
  final double trendScore;
  final double patternScore;
  final double volumeScore;
  final double momentumScore;
  final double fundamentalScore;
  final double riskScore;
  final String committeeRating;
  final String primaryPattern;
  final String setupStatus;
  final double currentPrice;
  final double breakoutLevel;
  final double distanceToBreakoutPct;
  final Map<String, dynamic>? tradePlan;
  final Map<String, dynamic>? aiExplanation;

  ScanResult({
    required this.id,
    required this.symbol,
    required this.companyName,
    required this.sector,
    required this.marketCapCategory,
    required this.scanDate,
    required this.overallScore,
    required this.trendScore,
    required this.patternScore,
    required this.volumeScore,
    required this.momentumScore,
    required this.fundamentalScore,
    required this.riskScore,
    required this.committeeRating,
    required this.primaryPattern,
    required this.setupStatus,
    required this.currentPrice,
    required this.breakoutLevel,
    required this.distanceToBreakoutPct,
    this.tradePlan,
    this.aiExplanation,
  });

  factory ScanResult.fromJson(Map<String, dynamic> json) {
    return ScanResult(
      id: json['id'] ?? 0,
      symbol: json['symbol'] ?? '',
      companyName: json['company_name'] ?? json['symbol'] ?? '',
      sector: json['sector'] ?? 'Industrials',
      marketCapCategory: json['market_cap_category'] ?? 'MidCap',
      scanDate: json['scan_date'] ?? '',
      overallScore: (json['overall_score'] ?? 0.0).toDouble(),
      trendScore: (json['trend_score'] ?? 0.0).toDouble(),
      patternScore: (json['pattern_score'] ?? 0.0).toDouble(),
      volumeScore: (json['volume_score'] ?? 0.0).toDouble(),
      momentumScore: (json['momentum_score'] ?? 0.0).toDouble(),
      fundamentalScore: (json['fundamental_score'] ?? 0.0).toDouble(),
      riskScore: (json['risk_score'] ?? 0.0).toDouble(),
      committeeRating: json['committee_rating'] ?? 'HIGH_CONFIDENCE',
      primaryPattern: json['primary_pattern'] ?? 'Cup and Handle',
      setupStatus: json['setup_status'] ?? 'NEAR_BREAKOUT',
      currentPrice: (json['current_price'] ?? 0.0).toDouble(),
      breakoutLevel: (json['breakout_level'] ?? 0.0).toDouble(),
      distanceToBreakoutPct: (json['distance_to_breakout_pct'] ?? 0.0).toDouble(),
      tradePlan: json['trade_plan'],
      aiExplanation: json['ai_explanation'],
    );
  }
}
