
package com.ecosphere.ai.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record CarbonRequest(

    @NotNull
    @DecimalMin("0.0")
    BigDecimal electricityKwh,

    @NotNull
    @DecimalMin("0.0")
    BigDecimal electricityFactor,

    @NotNull
    @DecimalMin("0.0")
    BigDecimal fuelLitres,

    @NotNull
    @DecimalMin("0.0")
    BigDecimal fuelFactor,

    @NotNull
    @DecimalMin("0.0")
    BigDecimal waterLitres,

    @NotNull
    @DecimalMin("0.0")
    BigDecimal waterFactor

) {}
