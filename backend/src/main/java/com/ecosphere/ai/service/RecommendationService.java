
package com.ecosphere.ai.service;

import com.ecosphere.ai.dto.RecommendationResponse;
import com.ecosphere.ai.model.OrganizationSettings;
import com.ecosphere.ai.model.ResourceConsumption;
import com.ecosphere.ai.repository.ConsumptionRepository;
import com.ecosphere.ai.repository.SettingsRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class RecommendationService {

    private final ConsumptionRepository consumptionRepository;
    private final SettingsRepository settingsRepository;

    public RecommendationService(
            ConsumptionRepository consumptionRepository,
            SettingsRepository settingsRepository) {
        this.consumptionRepository = consumptionRepository;
        this.settingsRepository = settingsRepository;
    }

    public RecommendationResponse analyze() {

        List<ResourceConsumption> records =
                new ArrayList<>(consumptionRepository.findAll());

        records.sort(Comparator.comparing(
                record -> record.getMonth() == null ? "" : record.getMonth()
        ));

        if (records.isEmpty()) {
            throw new IllegalStateException(
                    "No resource consumption records found."
            );
        }

        OrganizationSettings settings =
                settingsRepository.findAll().stream()
                        .findFirst()
                        .orElse(new OrganizationSettings(
                                "My Organization",
                                "Other",
                                0.7,
                                2.3,
                                0.0003
                        ));

        ResourceConsumption latest =
                records.get(records.size() - 1);

        List<ResourceConsumption> previousRecords =
                records.subList(0, records.size() - 1);

        double electricityFactor = settings.getElectricityFactor();
        double fuelFactor = settings.getFuelFactor();
        double waterFactor = settings.getWaterFactor();

        double latestEmissions =
                calculateEmissions(latest, settings);

        double historicalAverageEmissions = 0;

        if (!previousRecords.isEmpty()) {
            for (ResourceConsumption record : previousRecords) {
                historicalAverageEmissions +=
                        calculateEmissions(record, settings);
            }

            historicalAverageEmissions /=
                    previousRecords.size();
        }

        double emissionsChange = percentageChange(
                latestEmissions,
                historicalAverageEmissions
        );

        List<RecommendationResponse.ResourceAnalysis> analyses =
                new ArrayList<>();

        List<RecommendationResponse.Recommendation> recommendations =
                new ArrayList<>();

        List<String> insights = new ArrayList<>();

        double electricityAverage =
                average(previousRecords, "electricity",
                        latest.getElectricity());

        double waterAverage =
                average(previousRecords, "water",
                        latest.getWater());

        double fuelAverage =
                average(previousRecords, "fuel",
                        latest.getFuel());

        double electricityEmissions =
                latest.getElectricity() * electricityFactor;

        double waterEmissions =
                latest.getWater() * waterFactor;

        double fuelEmissions =
                latest.getFuel() * fuelFactor;

        addResourceAnalysis(
                "Electricity",
                latest.getElectricity(),
                electricityAverage,
                electricityEmissions,
                latestEmissions,
                electricityFactor,
                analyses,
                recommendations
        );

        addResourceAnalysis(
                "Water",
                latest.getWater(),
                waterAverage,
                waterEmissions,
                latestEmissions,
                waterFactor,
                analyses,
                recommendations
        );

        addResourceAnalysis(
                "Fuel",
                latest.getFuel(),
                fuelAverage,
                fuelEmissions,
                latestEmissions,
                fuelFactor,
                analyses,
                recommendations
        );

        String highestEmissionResource = "None";

        double highestContribution = -1;

        for (RecommendationResponse.ResourceAnalysis analysis
                : analyses) {

            if (analysis.emissionContribution() > highestContribution) {
                highestContribution =
                        analysis.emissionContribution();

                highestEmissionResource = analysis.resource();
            }
        }

        if (records.size() == 1) {
            insights.add(
                    "Only one consumption record is available. "
                    + "Historical comparisons will improve when "
                    + "more monthly records are added."
            );
        } else {
            insights.add(
                    "Consumption comparisons use the average of "
                    + "previous records, excluding the latest month."
            );
        }

        insights.add(
                highestEmissionResource
                + " contributes the most to the latest month's "
                + "calculated carbon emissions."
        );

        if (emissionsChange > 20) {
            insights.add(
                    "Total carbon emissions increased by more than "
                    + "20% compared with the previous-record average."
            );
        } else if (emissionsChange < -10) {
            insights.add(
                    "Total carbon emissions decreased by more than "
                    + "10% compared with the previous-record average."
            );
        } else {
            insights.add(
                    "Total carbon emissions are relatively stable "
                    + "compared with the previous-record average."
            );
        }

        double estimatedSavings = 0;

        for (RecommendationResponse.Recommendation recommendation
                : recommendations) {
            estimatedSavings +=
                    recommendation.estimatedEmissionSavings();
        }

        return new RecommendationResponse(
                settings.getOrganizationName(),
                records.size(),
                latest.getMonth(),
                round(latestEmissions),
                round(historicalAverageEmissions),
                round(emissionsChange),
                highestEmissionResource,
                analyses,
                insights,
                recommendations,
                round(estimatedSavings)
        );
    }

    private void addResourceAnalysis(
            String resource,
            double latest,
            double average,
            double emissions,
            double totalEmissions,
            double factor,
            List<RecommendationResponse.ResourceAnalysis> analyses,
            List<RecommendationResponse.Recommendation> recommendations) {

        double change = percentageChange(latest, average);

        double contribution = totalEmissions > 0
                ? (emissions / totalEmissions) * 100
                : 0;

        String status;

        if (change > 20) {
            status = "High";
        } else if (change < -10) {
            status = "Improving";
        } else {
            status = "Normal";
        }

        analyses.add(
                new RecommendationResponse.ResourceAnalysis(
                        resource,
                        round(latest),
                        round(average),
                        round(change),
                        round(emissions),
                        round(contribution),
                        status
                )
        );

        if (change > 20 && latest > 0) {

            double targetReduction = 10;

            double estimatedSavings =
                    latest * 0.10 * factor;

            String action;

            switch (resource) {
                case "Electricity":
                    action = "Review high-energy equipment usage, "
                            + "switch off idle equipment, and evaluate "
                            + "energy-efficient alternatives.";
                    break;

                case "Water":
                    action = "Inspect possible leaks, monitor water usage, "
                            + "and consider water-efficient equipment.";
                    break;

                default:
                    action = "Review fuel usage, optimize routes or "
                            + "equipment operation, and reduce "
                            + "unnecessary fuel consumption.";
                    break;
            }

            recommendations.add(
                    new RecommendationResponse.Recommendation(
                            resource,
                            "High",
                            resource + " consumption increased by "
                                    + round(change)
                                    + "% compared with the previous-record average.",
                            action,
                            targetReduction,
                            round(estimatedSavings)
                    )
            );
        }
    }

    private double calculateEmissions(
            ResourceConsumption record,
            OrganizationSettings settings) {

        return record.getElectricity()
                * settings.getElectricityFactor()
                + record.getWater()
                * settings.getWaterFactor()
                + record.getFuel()
                * settings.getFuelFactor();
    }

    private double average(
            List<ResourceConsumption> records,
            String resource,
            double fallback) {

        if (records.isEmpty()) {
            return fallback;
        }

        double total = 0;

        for (ResourceConsumption record : records) {
            switch (resource) {
                case "electricity":
                    total += record.getElectricity();
                    break;

                case "water":
                    total += record.getWater();
                    break;

                case "fuel":
                    total += record.getFuel();
                    break;
            }
        }

        return total / records.size();
    }

    private double percentageChange(
            double current,
            double previous) {

        if (previous == 0) {
            return current == 0 ? 0 : 100;
        }

        return ((current - previous) / previous) * 100;
    }

    private double round(double value) {
        return Math.round(value * 1000.0) / 1000.0;
    }
}
