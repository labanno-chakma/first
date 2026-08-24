package com.example.studentmanagement.repository;

import com.example.studentmanagement.model.XpLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface XpLogRepository extends JpaRepository<XpLog, Long> {
    List<XpLog> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<XpLog> findByUserIdAndCreatedAtGreaterThanEqualOrderByCreatedAtDesc(Long userId, LocalDateTime since);

    @Query("SELECT x.userId, SUM(x.amount) FROM XpLog x WHERE x.createdAt >= :since GROUP BY x.userId")
    List<Object[]> sumGroupByUserSince(@Param("since") LocalDateTime since);
}