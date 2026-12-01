
package com.ecosphere.ai.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "resource_consumption")
public class ResourceConsumption {

    @Id
    private String id;

    private String month;
    private double electricity;
    private double water;
    private double fuel;

    public ResourceConsumption() {
    }

    public ResourceConsumption(String month, double electricity,
                               double water, double fuel) {
        this.month = month;
        this.electricity = electricity;
        this.water = water;
        this.fuel = fuel;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getMonth() {
        return month;
    }

    public void setMonth(String month) {
        this.month = month;
    }

    public double getElectricity() {
        return electricity;
    }

    public void setElectricity(double electricity) {
        this.electricity = electricity;
    }

    public double getWater() {
        return water;
    }

    public void setWater(double water) {
        this.water = water;
    }

    public double getFuel() {
        return fuel;
    }

    public void setFuel(double fuel) {
        this.fuel = fuel;
    }
}
