package com.example.studentmanagement.repository;

import com.example.studentmanagement.model.CoinLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CoinLogRepository extends JpaRepository<CoinLog, Long> {

    List<CoinLog> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<CoinLog> findByUserIdAndCreatedAtGreaterThanEqualOrderByCreatedAtDesc(Long userId, LocalDateTime since);

    boolean existsByUserIdAndReason(Long userId, String reason);
}
