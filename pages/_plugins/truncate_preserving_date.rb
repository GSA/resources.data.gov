# Truncates a description like Liquid's built-in truncatewords, but never
# cuts off a trailing "Dated <date>." clause -- several guidance entries put
# the publication date at the very end of the description, and a plain
# word-count truncation chopped it mid-date (e.g. "Dated July 28, 2016."
# became "Dated…").
module Jekyll
  module TruncatePreservingDateFilter
    DATE_CLAUSE = /\A(.*?)(\s*Dated\s+[^.]*\.)\s*\z/m

    def truncate_preserving_date(input, word_limit = 32, truncate_string = "…")
      return input if input.nil?

      text = input.to_s
      match = text.match(DATE_CLAUSE)

      if match
        main_text = match[1]
        date_clause = match[2].strip
        truncated_main = truncate_words(main_text, word_limit, truncate_string)
        "#{truncated_main} #{date_clause}"
      else
        truncate_words(text, word_limit, truncate_string)
      end
    end

    private

    def truncate_words(text, word_limit, truncate_string)
      words = text.split(" ")
      return text if words.length <= word_limit

      words[0...word_limit].join(" ") + truncate_string
    end
  end
end

Liquid::Template.register_filter(Jekyll::TruncatePreservingDateFilter)
