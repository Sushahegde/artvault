package com.artvault.model;

import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "commissions")
public class Commission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tracking_code", nullable = false, unique = true, length = 12)
    private String trackingCode;

    @Column(name = "client_name", nullable = false, length = 100)
    private String clientName;

    @Column(name = "client_email", nullable = false)
    private String clientEmail;

    @Column(name = "commission_type", nullable = false, length = 50)
    private String commissionType;

    @Column(nullable = false, columnDefinition = "text")
    private String description;

    private Integer budget;

    private LocalDate deadline;

    @Column(name = "reference_url", length = 500)
    private String referenceUrl;

    // Stored as text ("IN_PROGRESS"), never as a number, so reordering the enum can't corrupt data.
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CommissionStatus status = CommissionStatus.REQUESTED;

    @Column(name = "quoted_price")
    private Integer quotedPrice;

    @Column(name = "artist_note", columnDefinition = "text")
    private String artistNote;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Commission() {
        // required by JPA
    }

    public Commission(String trackingCode, String clientName, String clientEmail, String commissionType,
                      String description, Integer budget, LocalDate deadline, String referenceUrl) {
        this.trackingCode = trackingCode;
        this.clientName = clientName;
        this.clientEmail = clientEmail;
        this.commissionType = commissionType;
        this.description = description;
        this.budget = budget;
        this.deadline = deadline;
        this.referenceUrl = referenceUrl;
    }

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getTrackingCode() { return trackingCode; }
    public String getClientName() { return clientName; }
    public String getClientEmail() { return clientEmail; }
    public String getCommissionType() { return commissionType; }
    public String getDescription() { return description; }
    public Integer getBudget() { return budget; }
    public LocalDate getDeadline() { return deadline; }
    public String getReferenceUrl() { return referenceUrl; }
    public CommissionStatus getStatus() { return status; }
    public void setStatus(CommissionStatus status) { this.status = status; }
    public Integer getQuotedPrice() { return quotedPrice; }
    public void setQuotedPrice(Integer quotedPrice) { this.quotedPrice = quotedPrice; }
    public String getArtistNote() { return artistNote; }
    public void setArtistNote(String artistNote) { this.artistNote = artistNote; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
