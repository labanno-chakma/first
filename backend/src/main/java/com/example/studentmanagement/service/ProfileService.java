package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class ProfileService {

    private final UserRepository userRepository;

    public ProfileService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public ApiDtos.ProfileResponse toProfile(User user) {
        ApiDtos.ProfileResponse res = new ApiDtos.ProfileResponse();
        res.id = user.getId();
        res.username = user.getUsername();
        res.fullName = user.getFullName();
        res.email = user.getEmail();
        res.role = user.getRole();
        res.avatar = user.getAvatar();
        res.xp = user.getXp();
        res.level = user.getLevel();
        res.currentStreak = user.getCurrentStreak();
        res.longestStreak = user.getLongestStreak();
        res.dailyGoal = user.getDailyGoal();
        res.publicProfile = user.isPublicProfile();
        res.country = user.getCountry();
        res.school = user.getSchool();
        res.createdAt = user.getCreatedAt();
        return res;
    }

    public ApiDtos.ProfileResponse update(User user, ApiDtos.UpdateProfileRequest req) {
        if (req.fullName != null && !req.fullName.isBlank()) {
            user.setFullName(req.fullName.trim());
        }
        if (req.avatar != null) {
            user.setAvatar(req.avatar);
        }
        if (req.country != null) {
            user.setCountry(req.country);
        }
        if (req.school != null) {
            user.setSchool(req.school);
        }
        if (req.dailyGoal != null && req.dailyGoal >= 1 && req.dailyGoal <= 50) {
            user.setDailyGoal(req.dailyGoal);
        }
        if (req.publicProfile != null) {
            user.setPublicProfile(req.publicProfile);
        }
        userRepository.save(user);
        return toProfile(user);
    }

    public ApiDtos.MessageResponse savePassword(User user) {
        userRepository.save(user);
        return new ApiDtos.MessageResponse("Password updated");
    }
}
