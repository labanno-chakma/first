package com.example.studentmanagement.util;

import java.util.List;

/**
 * Competitive rank tiers derived from player level.
 */
public final class Rank {

    public static class Tier {
        public final String name;
        public final String icon;
        public final String color;
        public final int minLevel;
        public final int maxLevel;

        public Tier(String name, String icon, String color, int minLevel, int maxLevel) {
            this.name = name;
            this.icon = icon;
            this.color = color;
            this.minLevel = minLevel;
            this.maxLevel = maxLevel;
        }
    }

    public static final List<Tier> TIERS = List.of(
            new Tier("Bronze", "🥉", "#CD7F32", 1, 4),
            new Tier("Silver", "🥈", "#9CA3AF", 5, 9),
            new Tier("Gold", "🥇", "#F59E0B", 10, 14),
            new Tier("Platinum", "💎", "#06B6D4", 15, 19),
            new Tier("Diamond", "🔷", "#3B82F6", 20, 29),
            new Tier("Master", "🛡️", "#A855F7", 30, 44),
            new Tier("Legend", "🔥", "#EC4899", 45, Integer.MAX_VALUE)
    );

    private Rank() {}

    public static Tier forLevel(int level) {
        if (level < 1) level = 1;
        for (Tier tier : TIERS) {
            if (level >= tier.minLevel && level <= tier.maxLevel) {
                return tier;
            }
        }
        return TIERS.get(0);
    }

    public static Tier nextTier(int level) {
        Tier current = forLevel(level);
        int index = TIERS.indexOf(current);
        if (index >= 0 && index < TIERS.size() - 1) {
            return TIERS.get(index + 1);
        }
        return null;
    }
}
