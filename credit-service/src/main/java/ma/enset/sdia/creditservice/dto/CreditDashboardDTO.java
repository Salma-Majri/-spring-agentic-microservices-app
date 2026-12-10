package ma.enset.sdia.creditservice.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CreditDashboardDTO {
    private long totalCount;
    private long pendingCount;
    private long acceptedCount;
    private long refusedCount;
    private double averageProcessingHours;
}