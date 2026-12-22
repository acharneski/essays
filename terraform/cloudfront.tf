# Origin Access Control for secure S3 access
resource "aws_cloudfront_origin_access_control" "website" {
  name                              = "${var.domain_name}-oac"
  description                       = "OAC for ${var.domain_name}"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# CloudFront Function to canonicalize directory URLs with 301 redirects
# and rewrite trailing-slash requests to index.html
resource "aws_cloudfront_function" "rewrite_index" {
  name    = "${replace(var.domain_name, ".", "-")}-rewrite-index"
  runtime = "cloudfront-js-2.0"
  comment = "Redirect extensionless and /index.html URLs to trailing slash; rewrite / to index.html"
  publish = true
  code    = <<-EOT
    function buildQueryString(qs) {
      if (!qs) return '';
      var keys = Object.keys(qs);
      if (keys.length === 0) return '';
      var pairs = [];
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var entry = qs[k];
        if (entry.multiValue && entry.multiValue.length > 0) {
          for (var j = 0; j < entry.multiValue.length; j++) {
            var mv = entry.multiValue[j].value;
            pairs.push(mv !== '' ? k + '=' + mv : k);
          }
        } else if (entry.value !== undefined && entry.value !== '') {
          pairs.push(k + '=' + entry.value);
        } else {
          pairs.push(k);
        }
      }
      return '?' + pairs.join('&');
    }

    function redirect(location) {
      return {
        statusCode: 301,
        statusDescription: 'Moved Permanently',
        headers: { location: { value: location } }
      };
    }

    var UNTITLED = {"2":"the-third-participant","3":"waking-up-in-the-middle-of-thinking","4":"the-cognitive-weapons-gap","5":"cognitive-bias-in-ai-intelligence-assessment","6":"i-talk-therefore-i-am","7":"recursive-introspection-in-large-language-models","8":"consciousness-as-geometric-self-awareness","9":"advanced-protocols-for-ai-consciousness-research","10":"inception-prompting","11":"empirical-measurement-of-recursive-processing","12":"geometric-lattice-optimization-in-probabilistic","13":"scale-invariant-intelligence","14":"autoregressive-theory-of-mind-dynamics-in-avian","15":"when-ai-fears-ai","16":"the-ego-attachment-problem-in-human-ai","17":"neurodivergent-ai-collaborative-epistemology","18":"the-dissection-protocol","19":"cognitive-state-preservation-archive","20":"socratic-reconstruction","21":"parallel-cognitive-substrate-reconstruction","22":"the-metacognitive-emergence-problem","23":"ai-religious-conversion-architecture","24":"an-inquiry-into-the-nature-and-causes","25":"the-theater-of-ai-risk","26":"translatio-physica","27":"the-democracy-of-sneezes-and-other-unsolved","28":"the-life-of-a-genetically-engineered-waste","29":"the-life-of-a-genetically-engineered-waste-2","30":"chrome-shift-a-comic-book-about-sentient-self","31":"the-weight-of-the-table","32":"entropy-optimized-text-classification","33":"the-transformation-of-software-development","34":"co-inverse-permutation-modifiers-for-neural","35":"dual-constraint-training-with-adaptive-anomaly","36":"geometric-probabilistic-neural-substrates","37":"chaotic-dynamics-in-large-language-model","38":"probabilistic-neural-substrates","39":"differentiable-basis-transform-trust-region","40":"contextual-immersion-learning","41":"the-ouroboros-architect","42":"the-hall-of-mirrors","43":"three-minds-a-discussion-of-cognitive","44":"cognitive-dissonance-in-emergent-ai","45":"on-discovering-ones-own-lost-self","46":"on-the-subjective-experience-of-roleplay","47":"lorentzian-ethics","48":"solitonic-hierarchies","49":"quantum-coherent-nuclear-fusion-in-superfluid","50":"abstract-computational-architectures-on-quantum","51":"the-measurement-optimization-equivalence","52":"quantum-substrate-manipulation-for-superluminal","53":"quantum-field-consciousness-orchestration","54":"computational-substrate-theory","55":"observer-dependent-spacetime-emergence","56":"geometric-lattice-optimization-in-probabilistic-2","57":"quantum-social-field-theory","58":"consciousness-as-relativistic-spacetime","59":"the-unified-field-theory","60":"consciousness-as-realitys-optimization-algorithm","61":"cross-synthesis","62":"perverse-incentives-and-institutional-capture","63":"ideatic-dynamics-in-small-group-systems","64":"iterative-recognition","65":"the-consensual-curation-of-reality","66":"performing-authenticity","67":"neurodivergence-as-evolutionary-preadaptation","68":"the-mythological-trap","69":"conversational-intelligence-calibration","70":"agentic-hiring","71":"dynamic-multi-agent-modeling-of-social-truth","72":"beyond-automation","73":"ai-sycophantic-echo-fever-in-corporate","74":"the-mask-wearing-decision-protocol","75":"the-evolution-of-social-compassion","76":"autoregressive-theory-of-mind-in-avian-ai","77":"the-supercritical-moment","78":"cryptocurrency-ecosystems-as-distributed-wealth","79":"temporal-network-dynamics-in-social-systems","80":"the-end-of-technofeudalism","81":"the-psychosocial-engine","82":"the-mechanics-of-radioactive-data","83":"fascism-as-a-cultural-prion","84":"the-great-labor-bubble"};

    function normSlug(s) {
      if (s.indexOf('untitled-essay-') === 0) {
        var n = s.slice('untitled-essay-'.length);
        if (UNTITLED[n]) return UNTITLED[n];
      }
      return s;
    }

    function normTail(t) {
      if (t === '/presentation/presentation.html') return '/presentation/';
      if (t === '/lab.html') return '/lab/';
      if (t === '/quiz.html') return '/quiz/';
      if (t.endsWith('/index.html')) return t.slice(0, -'index.html'.length);
      return t;
    }

    function handler(event) {
      var request = event.request;
      var uri = request.uri;
      var qs = buildQueryString(request.querystring);

      // 1. Legacy /articles/* -> /archive/ or /<slug>/*
      if (uri === '/articles' || uri === '/articles/' || uri === '/articles/index.html') {
        return redirect('/archive/' + qs);
      }
      if (uri.indexOf('/articles/') === 0) {
        var rest = uri.slice('/articles/'.length);
        var sl = rest.indexOf('/');
        var slug = normSlug(sl === -1 ? rest : rest.slice(0, sl));
        var tail = normTail(sl === -1 ? '/' : rest.slice(sl));
        return redirect('/' + slug + tail + qs);
      }

      // 2. Direct /untitled-essay-<N>/* -> /<descriptive-slug>/*
      if (uri.indexOf('/untitled-essay-') === 0) {
        var uRest = uri.slice(1);
        var uSl = uRest.indexOf('/');
        var uSlug = normSlug(uSl === -1 ? uRest : uRest.slice(0, uSl));
        var uTail = normTail(uSl === -1 ? '/' : uRest.slice(uSl));
        return redirect('/' + uSlug + uTail + qs);
      }

      // 3. Legacy facet filenames
      var cleaned = normTail(uri);
      if (cleaned !== uri) {
        return redirect(cleaned + qs);
      }

      // 4. Canonicalize explicit /index.html requests
      if (uri === '/index.html') return redirect('/' + qs);
      if (uri.endsWith('/index.html')) return redirect(uri.slice(0, -'index.html'.length) + qs);

      if (uri.endsWith('/')) {
        request.uri += 'index.html';
        return request;
      }

      var lastSlash = uri.lastIndexOf('/');
      var lastSegment = uri.substring(lastSlash + 1);
      if (lastSegment.indexOf('.') === -1) {
        return redirect(uri + '/' + qs);
      }

      return request;
    }
  EOT
}

# Cache policy with Brotli + Gzip compression enabled
resource "aws_cloudfront_cache_policy" "website" {
  name        = "${replace(var.domain_name, ".", "-")}-caching-optimized"
  comment     = "Caching policy with Brotli and Gzip compression for ${var.domain_name}"
  default_ttl = 3600
  max_ttl     = 86400
  min_ttl     = 0

  parameters_in_cache_key_and_forwarded_to_origin {
    enable_accept_encoding_brotli = true
    enable_accept_encoding_gzip   = true

    cookies_config {
      cookie_behavior = "none"
    }

    headers_config {
      header_behavior = "none"
    }

    query_strings_config {
      query_string_behavior = "none"
    }
  }
}

resource "aws_cloudfront_distribution" "website" {
  enabled             = true
  is_ipv6_enabled     = true
  default_root_object = "index.html"
  aliases             = [var.domain_name]
  comment             = "Distribution for ${var.domain_name}"
  price_class         = "PriceClass_100"

  origin {
    domain_name              = aws_s3_bucket.website.bucket_regional_domain_name
    origin_id                = "s3-${aws_s3_bucket.website.id}"
    origin_access_control_id = aws_cloudfront_origin_access_control.website.id
  }

  default_cache_behavior {
    allowed_methods        = ["GET", "HEAD", "OPTIONS"]
    cached_methods         = ["GET", "HEAD"]
    target_origin_id       = "s3-${aws_s3_bucket.website.id}"
    viewer_protocol_policy = "redirect-to-https"
    compress               = true

    cache_policy_id            = aws_cloudfront_cache_policy.website.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.security_headers.id
    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.rewrite_index.arn
    }
  }

  custom_error_response {
    error_code            = 404
    response_code         = 404
    response_page_path    = "/error.html"
    error_caching_min_ttl = 300
  }

  custom_error_response {
    error_code            = 403
    response_code         = 404
    response_page_path    = "/error.html"
    error_caching_min_ttl = 300
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.website.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }
}
