package com.medicare.medicareplus.service;

import com.medicare.medicareplus.entity.Doctor;
import com.medicare.medicareplus.entity.DoctorSlot;
import com.medicare.medicareplus.repository.DoctorRepository;
import com.medicare.medicareplus.repository.DoctorSlotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DoctorSlotService {

    private final DoctorSlotRepository slotRepository;
    private final DoctorRepository doctorRepository;

    public List<DoctorSlot> getSlots(Long doctorId) {
        return slotRepository.findByDoctor_Id(doctorId);
    }

    public List<DoctorSlot> getAvailableSlots(Long doctorId) {
        return slotRepository.findByDoctor_IdAndIsBookedFalse(doctorId);
    }

    public DoctorSlot addSlot(Long doctorId, String dayOfWeek, String startTime, String endTime) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
        DoctorSlot slot = DoctorSlot.builder()
                .doctor(doctor)
                .dayOfWeek(dayOfWeek)
                .startTime(startTime)
                .endTime(endTime)
                .isBooked(false)
                .build();
        return slotRepository.save(slot);
    }

    public DoctorSlot bookSlot(Long slotId) {
        DoctorSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new RuntimeException("Slot not found"));
        if (slot.getIsBooked()) {
            throw new RuntimeException("Slot already booked");
        }
        slot.setIsBooked(true);
        return slotRepository.save(slot);
    }

    public void deleteSlot(Long slotId) {
        slotRepository.deleteById(slotId);
    }
}
