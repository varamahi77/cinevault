package com.moviebooking.service;

import com.moviebooking.dto.request.ScreenRequest;
import com.moviebooking.dto.response.ScreenResponse;
import com.moviebooking.entity.Screen;
import com.moviebooking.entity.Theatre;
import com.moviebooking.exception.DuplicateResourceException;
import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.repository.ScreenRepository;
import com.moviebooking.repository.SeatRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ScreenService {

    private final ScreenRepository screenRepository;
    private final SeatRepository seatRepository;
    private final TheatreService theatreService;

    public ScreenService(ScreenRepository screenRepository, SeatRepository seatRepository, TheatreService theatreService) {
        this.screenRepository = screenRepository;
        this.seatRepository = seatRepository;
        this.theatreService = theatreService;
    }

    @Transactional(readOnly = true)
    public List<ScreenResponse> getScreensByTheatre(Long theatreId) {
        theatreService.findTheatreOrThrow(theatreId);
        return screenRepository.findByTheatreIdOrderByNameAsc(theatreId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ScreenResponse createScreen(Long theatreId, ScreenRequest request) {
        Theatre theatre = theatreService.findTheatreOrThrow(theatreId);
        String name = request.name().trim();
        if (screenRepository.existsByTheatreIdAndNameIgnoreCase(theatreId, name)) {
            throw new DuplicateResourceException("A screen named '" + name + "' already exists in this theatre.");
        }

        Screen screen = new Screen();
        screen.setTheatre(theatre);
        screen.setName(name);
        screen.setCapacity(request.capacity());
        return toResponse(screenRepository.save(screen));
    }

    @Transactional
    public ScreenResponse updateScreen(Long screenId, ScreenRequest request) {
        Screen screen = findScreenOrThrow(screenId);
        screen.setName(request.name().trim());
        screen.setCapacity(request.capacity());
        return toResponse(screenRepository.save(screen));
    }

    @Transactional
    public void deleteScreen(Long screenId) {
        Screen screen = findScreenOrThrow(screenId);
        screenRepository.delete(screen);
    }

    public Screen findScreenOrThrow(Long screenId) {
        return screenRepository.findById(screenId)
                .orElseThrow(() -> new ResourceNotFoundException("Screen not found with ID: " + screenId));
    }

    public ScreenResponse toResponse(Screen screen) {
        return new ScreenResponse(
                screen.getId(),
                screen.getTheatre().getId(),
                screen.getTheatre().getName(),
                screen.getName(),
                screen.getCapacity(),
                seatRepository.countByScreenId(screen.getId()),
                screen.getCreatedAt()
        );
    }
}
