package com.artvault.repository;

import com.artvault.model.Commission;
import com.artvault.model.CommissionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CommissionRepository extends JpaRepository<Commission, Long> {

    Optional<Commission> findByTrackingCode(String trackingCode);

    boolean existsByTrackingCode(String trackingCode);

    Page<Commission> findByStatus(CommissionStatus status, Pageable pageable);

    long countByStatus(CommissionStatus status);
}
