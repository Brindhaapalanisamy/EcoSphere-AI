
package com.ecosphere.ai.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "organization_settings")
public class OrganizationSettings {

    @Id
    private String id;

    private String organizationName;
    private String industry;

    private double electricityFactor;
    private double fuelFactor;
    private double waterFactor;

    public OrganizationSettings() {
    }

    public OrganizationSettings(
            String organizationName,
            String industry,
            double electricityFactor,
            double fuelFactor,
            double waterFactor) {

        this.organizationName = organizationName;
        this.industry = industry;
        this.electricityFactor = electricityFactor;
        this.fuelFactor = fuelFactor;
        this.waterFactor = waterFactor;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getOrganizationName() {
        return organizationName;
    }

    public void setOrganizationName(String organizationName) {
        this.organizationName = organizationName;
    }

    public String getIndustry() {
        return industry;
    }

    public void setIndustry(String industry) {
        this.industry = industry;
    }

    public double getElectricityFactor() {
        return electricityFactor;
    }

    public void setElectricityFactor(double electricityFactor) {
        this.electricityFactor = electricityFactor;
    }

    public double getFuelFactor() {
        return fuelFactor;
    }

    public void setFuelFactor(double fuelFactor) {
        this.fuelFactor = fuelFactor;
    }

    public double getWaterFactor() {
        return waterFactor;
    }

    public void setWaterFactor(double waterFactor) {
        this.waterFactor = waterFactor;
    }
}
