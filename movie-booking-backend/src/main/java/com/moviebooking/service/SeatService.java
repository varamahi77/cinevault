package com.moviebooking.service;

import com.moviebooking.dto.request.SeatBulkRequest;
import com.moviebooking.dto.response.SeatResponse;
import com.moviebooking.entity.Screen;
import com.moviebooking.entity.Seat;
import com.moviebooking.exception.BookingException;
import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.repository.SeatRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class SeatService {

    private final SeatRepository seatRepository;
    private final ScreenService screenService;

    public SeatService(SeatRepository seatRepository, ScreenService screenService) {
        this.seatRepository = seatRepository;
        this.screenService = screenService;
    }

    @Transactional(readOnly = true)
    public List<SeatResponse> getSeatsByScreen(Long screenId) {
        screenService.findScreenOrThrow(screenId);
        return seatRepository.findByScreenIdOrderByRowLabelAscSeatNumberAsc(screenId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public List<SeatResponse> configureSeats(Long screenId, SeatBulkRequest request) {
        Screen screen = screenService.findScreenOrThrow(screenId);

        if (request.seats().size() > screen.getCapacity()) {
            throw new BookingException("Configured seat count (" + request.seats().size()
                    + ") exceeds screen capacity (" + screen.getCapacity() + ").");
        }

        if (request.replaceExisting()) {
            seatRepository.deleteByScreenId(screenId);
            seatRepository.flush();
        }

        Set<String> existingCodes = new HashSet<>();
        if (!request.replaceExisting()) {
            seatRepository.findByScreenIdOrderByRowLabelAscSeatNumberAsc(screenId)
                    .forEach(s -> existingCodes.add(s.getSeatCode()));
        }

        List<Seat> toSave = new ArrayList<>();
        for (SeatBulkRequest.SeatItemRequest item : request.seats()) {
            String row = item.rowLabel().trim().toUpperCase();
            String code = row + item.seatNumber();
            if (!existingCodes.add(code)) {
                throw new BookingException("Duplicate seat code detected: " + code);
            }
            Seat seat = new Seat();
            seat.setScreen(screen);
            seat.setRowLabel(row);
            seat.setSeatNumber(item.seatNumber());
            seat.setSeatCode(code);
            seat.setCategory(item.category());
            seat.setActive(item.active());
            toSave.add(seat);
        }

        return seatRepository.saveAll(toSave).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public SeatResponse toggleSeatActive(Long seatId, boolean active) {
        Seat seat = seatRepository.findById(seatId)
                .orElseThrow(() -> new ResourceNotFoundException("Seat not found with ID: " + seatId));
        seat.setActive(active);
        return toResponse(seatRepository.save(seat));
    }

    public SeatResponse toResponse(Seat seat) {
        return new SeatResponse(
                seat.getId(),
                seat.getScreen().getId(),
                seat.getRowLabel(),
                seat.getSeatNumber(),
                seat.getSeatCode(),
                seat.getCategory(),
                seat.isActive()
        );
    }
}
