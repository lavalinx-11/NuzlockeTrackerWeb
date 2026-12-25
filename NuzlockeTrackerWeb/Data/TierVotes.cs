using Microsoft.EntityFrameworkCore;
using NuzlockeTrackerWeb.Components.GameData;

namespace NuzlockeTrackerWeb.Data;

public class TierVote
{
    public int CharacterId { get; set; }
    public string Voter { get; set; } = "";
    public CharacterTier Tier { get; set; }
}

// The tier a character was last voted into
public class TierChange
{
    public int CharacterId { get; set; }
    public CharacterTier Tier { get; set; }
}

public static class TierVoting
{
    public const int VotesNeeded = 4;
    public const int TieVotes = 3;

    public static void Apply(IEnumerable<TierChange> changes)
    {
        foreach (var change in changes)
        {
            var c = CharacterData.MasterList.FirstOrDefault(x => x.ID == change.CharacterId);
            if (c != null) c.Tier = change.Tier;
        }
    }

    // The winning tier, or null while the vote is still open
    public static CharacterTier? Result(List<TierVote> cast)
    {
        var counts = cast.GroupBy(v => v.Tier).Select(g => (Tier: g.Key, Count: g.Count())).ToList();
        if (counts.Count == 0) return null;
        int most = counts.Max(x => x.Count);
        var leaders = counts.Where(x => x.Count == most).Select(x => x.Tier).ToList();
        if (leaders.Count == 1) return most >= VotesNeeded ? leaders[0] : null;
        return most >= TieVotes ? leaders[Random.Shared.Next(leaders.Count)] : null;
    }
}
