
package com.ecosphere.ai.controller;

import com.ecosphere.ai.model.OrganizationSettings;
import com.ecosphere.ai.repository.SettingsRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsRepository repository;

    public SettingsController(SettingsRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public OrganizationSettings getSettings() {

        List<OrganizationSettings> settings =
                repository.findAll();

        if (settings.isEmpty()) {
            return repository.save(new OrganizationSettings(
                    "My Organization",
                    "Other",
                    0.7,
                    2.3,
                    0.0003
            ));
        }

        return settings.get(0);
    }

    @PutMapping
    public OrganizationSettings updateSettings(
            @RequestBody OrganizationSettings settings) {

        if (settings.getOrganizationName() == null
                || settings.getOrganizationName().isBlank()) {
            throw new IllegalArgumentException(
                    "Organization name is required."
            );
        }

        if (settings.getElectricityFactor() < 0
                || settings.getFuelFactor() < 0
                || settings.getWaterFactor() < 0) {
            throw new IllegalArgumentException(
                    "Emission factors cannot be negative."
            );
        }

        List<OrganizationSettings> existing =
                repository.findAll();

        if (!existing.isEmpty()) {
            settings.setId(existing.get(0).getId());
        }

        return repository.save(settings);
    }
}
