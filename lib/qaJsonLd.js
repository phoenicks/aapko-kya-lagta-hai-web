// The Question/Answer structured data shared by the debate page and the
// monthly digest pages. The site itself is the author: it asks the question
// and publishes the crowd's verdict.
export function qaJsonLd(post, answerText, siteUrl) {
  const url = `${siteUrl}/debate/${post.slug}`;
  const author = { "@type": "Organization", name: "Aapko Kya Lagta Hai", url: siteUrl };

  return {
    "@type": "QAPage",
    mainEntity: {
      "@type": "Question",
      name: post.prompt_en,
      text: post.prompt_hi,
      author,
      datePublished: post.created_at,
      answerCount: 1,
      acceptedAnswer: {
        "@type": "Answer",
        text: answerText,
        url: `${url}#verdict`,
        author,
        datePublished: post.created_at,
        upvoteCount: post.up_count || 0,
      },
    },
  };
}
