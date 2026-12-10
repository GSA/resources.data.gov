# Selects entries whose tags include the given keyword, matching without
# regard to letter case (for example "metadata standard" matches the
# keyword "Metadata Standard"). Used to fix keyword pages that missed
# entries whose tags differ from the keyword only in case; the links still
# worked because the slug was the same, but the listing came back empty.
#
# This does the whole selection in Ruby, rather than filtering inside a
# Liquid `where_exp` expression, because Liquid's `where_exp` expression
# parser does not support filter pipes (`a | b`) inside the expression
# string -- only conditions.
module Jekyll
  module SelectByTagFilter
    def select_by_tag(resources, keyword)
      return [] unless resources.is_a?(Array) && keyword

      downcased_keyword = keyword.to_s.downcase
      resources.select do |resource|
        tags = resource["tags"]
        tags.is_a?(Array) && tags.any? { |tag| tag.to_s.downcase == downcased_keyword }
      end
    end
  end
end

Liquid::Template.register_filter(Jekyll::SelectByTagFilter)
