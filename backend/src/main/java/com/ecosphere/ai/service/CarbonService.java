
package com.ecosphere.ai.service;

import com.ecosphere.ai.dto.CarbonRequest;
import com.ecosphere.ai.dto.CarbonResponse;
import com.ecosphere.ai.model.OrganizationSettings;
import com.ecosphere.ai.repository.SettingsRepository;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class CarbonService {

    private final SettingsRepository settingsRepository;

    public CarbonService(SettingsRepository settingsRepository) {
        this.settingsRepository = settingsRepository;
    }

    public CarbonResponse calculate(CarbonRequest request) {

        OrganizationSettings settings =
            settingsRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(() -> settingsRepository.save(
                    new OrganizationSettings(
                        "My Organization",
                        "Other",
                        0.7,
                        2.3,
                        0.0003
                    )
                ));

        BigDecimal electricityFactor =
            BigDecimal.valueOf(settings.getElectricityFactor());

        BigDecimal fuelFactor =
            BigDecimal.valueOf(settings.getFuelFactor());

        BigDecimal waterFactor =
            BigDecimal.valueOf(settings.getWaterFactor());

        BigDecimal electricity =
            request.electricityKwh().multiply(electricityFactor);

        BigDecimal fuel =
            request.fuelLitres().multiply(fuelFactor);

        BigDecimal water =
            request.waterLitres().multiply(waterFactor);

        BigDecimal total =
            electricity.add(fuel).add(water);

        return new CarbonResponse(
            electricity.setScale(3, RoundingMode.HALF_UP),
            fuel.setScale(3, RoundingMode.HALF_UP),
            water.setScale(3, RoundingMode.HALF_UP),
            total.setScale(3, RoundingMode.HALF_UP),
            "kg CO2e"
        );
    }
}
