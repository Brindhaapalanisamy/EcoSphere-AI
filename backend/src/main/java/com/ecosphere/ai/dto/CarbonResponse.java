
package com.ecosphere.ai.dto;

import java.math.BigDecimal;

public record CarbonResponse(
    BigDecimal electricityEmissions,
    BigDecimal fuelEmissions,
    BigDecimal waterEmissions,
    BigDecimal totalEmissions,
    String unit
) {}
