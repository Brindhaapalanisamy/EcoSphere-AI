
package com.ecosphere.ai.dto;

import java.math.BigDecimal;
import java.util.List;

public record PredictionRequest(
    List<MonthlyResource> records
) {
    public record MonthlyResource(
        String month,
        BigDecimal electricity,
        BigDecimal water,
        BigDecimal fuel
    ) {}
}
