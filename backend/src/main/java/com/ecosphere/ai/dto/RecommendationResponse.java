
package com.ecosphere.ai.dto;

import java.util.List;

public record RecommendationResponse(
        String organizationName,
        int recordsAnalyzed,
        String latestMonth,
        double latestEmissions,
        double historicalAverageEmissions,
        double emissionsChangePercentage,
        String highestEmissionResource,
        List<ResourceAnalysis> resourceAnalysis,
        List<String> insights,
        List<Recommendation> recommendations,
        double estimatedPotentialSavings
) {

    public record ResourceAnalysis(
            String resource,
            double latestConsumption,
            double historicalAverage,
            double changePercentage,
            double emissionContribution,
            double contributionPercentage,
            String status
    ) {}

    public record Recommendation(
            String resource,
            String priority,
            String finding,
            String suggestedAction,
            double targetReductionPercentage,
            double estimatedEmissionSavings
    ) {}
}
