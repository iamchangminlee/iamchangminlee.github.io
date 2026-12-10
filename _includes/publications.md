<h2 id="publications" style="margin: 2px 0px -15px;">Publications</h2>

<div class="publications">
<ol class="bibliography">

{% for link in site.data.publications.main %}

<li>
<div class="pub-row"{% if link.image_ratio %} style="--preview-ratio: {{ link.image_ratio }}"{% endif %}>
  <div class="col-sm-3 abbr" style="position: relative;padding-right: 15px;padding-left: 15px;">
    {% if link.image %} 
    <button class="teaser teaser-trigger" type="button" aria-expanded="false" aria-controls="figure-preview-{{ forloop.index }}" aria-label="Enlarge figure for {{ link.title }}" title="Enlarge figure">
      <img src="{{ link.image }}" alt="{{ link.title }}">
    </button>
    {% if link.conference_short %} 
    <abbr class="badge">{{ link.conference_short }}</abbr>
    {% endif %}
    {% endif %}
  </div>
  <div class="col-sm-9" style="position: relative;padding-right: 15px;padding-left: 20px;">
      <div class="title"><a{% if link.pdf %} href="{{ link.pdf }}"{% endif %}>{{ link.title }}</a></div>
      <div class="author">{{ link.authors }}</div>
      <div class="periodical"><em>{{ link.conference }}</em>
      </div>
    <div class="links">
      {% if link.pdf %} 
      <a href="{{ link.pdf }}" class="btn btn-sm z-depth-0" role="button" target="_blank" rel="noopener" style="font-size:12px;">Paper</a>
      {% endif %}
      {% if link.supplementary %}
      <a href="{{ link.supplementary }}" class="btn btn-sm z-depth-0" role="button" target="_blank" rel="noopener" style="font-size:12px;">Supplementary Material</a>
      {% endif %}
      {% if link.code %} 
      <a href="{{ link.code }}" class="btn btn-sm z-depth-0" role="button" target="_blank" rel="noopener" style="font-size:12px;">Code</a>
      {% endif %}
      {% if link.page %} 
      <a href="{{ link.page }}" class="btn btn-sm z-depth-0" role="button" target="_blank" rel="noopener" style="font-size:12px;">Project Page</a>
      {% endif %}
      {% if link.notes %} 
      <strong> <i style="color:#e74d3c">{{ link.notes }}</i></strong>
      {% endif %}
      {% if link.others %} 
      {{ link.others }}
      {% endif %}
    </div>
  </div>
  <button class="teaser-preview" id="figure-preview-{{ forloop.index }}" type="button" aria-label="Restore publication details for {{ link.title }}" hidden>
    <img src="{{ link.image }}" data-full-src="{{ link.image_full | default: link.image }}" alt="{{ link.title }} — enlarged figure">
  </button>
</div>
</li>
<br>

{% endfor %}

</ol>
</div>
