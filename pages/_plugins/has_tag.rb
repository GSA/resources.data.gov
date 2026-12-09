# Case-insensitive tag membership check, used to fix keyword pages that
# missed entries whose tags differ from the keyword only in letter case
# (for example "metadata standard" vs. "Metadata Standard").
module Jekyll
  module HasTagFilter
    def has_tag(tags, keyword)
      return false unless tags.is_a?(Array) && keyword
      downcased_keyword = keyword.to_s.downcase
      tags.any? { |tag| tag.to_s.downcase == downcased_keyword }
    end
  end
end

Liquid::Template.register_filter(Jekyll::HasTagFilter)
