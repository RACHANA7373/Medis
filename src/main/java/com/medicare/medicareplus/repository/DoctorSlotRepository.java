package com.medicare.medicareplus.repository;

import com.medicare.medicareplus.entity.DoctorSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;



@Repository
public interface DoctorSlotRepository extends JpaRepository<DoctorSlot, Long> {

    List<DoctorSlot> findByDoctor_Id(Long doctorId);

    List<DoctorSlot> findByDoctor_IdAndIsBookedFalse(Long doctorId);
}
