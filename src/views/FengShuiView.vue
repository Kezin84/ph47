<template>
  <div class="fs-page">
    <!-- Dark Architectural Contrast Banner -->
    <PageBanner
      :image="bannerMedia.image"
      :image-focal="bannerMedia.focal"
      :ambient="true"
    >
      <nav class="breadcrumb" aria-label="Breadcrumb" v-reveal="{ delay: 20, y: 10 }">
        <RouterLink :to="lp('/')">{{ t('navHome') }}</RouterLink>
        <span class="sep">›</span>
        <template v-if="routePurposeObj">
          <RouterLink :to="lp('/phong-thuy')">{{ t('navFengShui') }}</RouterLink>
          <span class="sep">›</span>
          <span>{{ pickLang(routePurposeObj.shortLabel, lang) }}</span>
        </template>
        <span v-else>{{ t('navFengShui') }}</span>
      </nav>
      <span
        class="eyebrow"
        :data-cms-field="!routePurposeObj ? 'fengShuiPage.eyebrow' : undefined"
        v-reveal="{ delay: 70, y: 12 }"
      >
        {{ activeBanner.eyebrow }}
      </span>
      <h1
        :data-cms-field="!routePurposeObj ? 'fengShuiPage.title' : undefined"
        v-reveal="{ delay: 130, y: 16 }"
      >
        {{ activeBanner.title }}
      </h1>
      <p
        :data-cms-field="!routePurposeObj ? 'fengShuiPage.subtitle' : undefined"
        v-reveal="{ delay: 190, y: 14 }"
      >
        {{ activeBanner.subtitle }}
      </p>

      <!-- SEO Silo Purpose Switcher (Real Crawlable Links — 0ms seamless switch without losing inputs) -->
      <nav class="fs-banner-silo" :aria-label="ui.purposeLabel" v-reveal="{ delay: 230, y: 12 }">
        <RouterLink
          v-for="p in FENG_SHUI_PURPOSES"
          :key="p.key"
          :to="lp(p.basePath)"
          class="fs-silo-link"
          :class="{ 'is-active': purpose === p.key }"
          @click="onBannerPurposeClick(p)"
        >
            <Hammer v-if="p.key === 'renovate'" :size="15" />
            <Armchair v-else-if="p.key === 'interior'" :size="15" />
            <HomeIcon v-else :size="15" />
            <span class="fs-silo-lbl-desktop">{{ pickLang(p.shortLabel, lang) }}</span>
            <span class="fs-silo-lbl-mobile">{{ pickLang(p.mobileLabel || p.shortLabel, lang) }}</span>
          </RouterLink>
        </nav>
    </PageBanner>

    <section class="section">
      <div class="container">
        <!-- ================= STEP 1: SELECT TARGET (SOLO OR COUPLE) ================= -->
        <div ref="formTopRef" class="fs-wizard-card" v-reveal="{ delay: 70, y: 14 }">
          <div class="fs-step-head">
            <span class="fs-step-pill">01</span>
            <div>
              <h2>{{ ui.step1Title }}</h2>
              <p>{{ ui.step1Sub }}</p>
            </div>
          </div>

          <div class="fs-audience-grid">
            <button
              type="button"
              class="fs-audience-card card-trace card-trace--sm"
              :class="{ 'is-active': mode === 'solo' }"
              @click="chooseMode('solo')"
            >
              <span class="fs-audience-icon"><User :size="22" /></span>
              <div class="fs-audience-text">
                <strong>{{ ui.modeSolo }}</strong>
                <small>{{ ui.modeSoloDesc }}</small>
              </div>
              <span class="fs-audience-check">
                <CheckCircle2 v-if="mode === 'solo'" :size="18" />
              </span>
            </button>

            <button
              type="button"
              class="fs-audience-card card-trace card-trace--sm"
              :class="{ 'is-active': mode === 'couple' }"
              @click="chooseMode('couple')"
            >
              <span class="fs-audience-icon fs-audience-icon--bronze"><Users :size="22" /></span>
              <div class="fs-audience-text">
                <strong>{{ ui.modeCouple }}</strong>
                <small>{{ ui.modeCoupleDesc }}</small>
              </div>
              <span class="fs-audience-check">
                <CheckCircle2 v-if="mode === 'couple'" :size="18" />
              </span>
            </button>
          </div>

          <!-- ================= STEP 2: BIRTH DATE, OWNER ROLE & PROPERTY TYPE ================= -->
          <transition name="fs-expand">
            <div v-if="mode" class="fs-step2-wrap">
              <div class="fs-step-head" style="margin-top: 24px; padding-top: 22px; border-top: 1px solid var(--border)">
                <span class="fs-step-pill fs-step-pill--bronze">02</span>
                <div>
                  <h2>{{ ui.step2Title }}</h2>
                  <p>{{ ui.step2Sub }}</p>
                </div>
              </div>

              <!-- Birth Dates Grid -->
              <div class="fs-persons-grid" :class="{ 'is-couple': mode === 'couple' }">
                <!-- Person 1 -->
                <div class="fs-person-box">
                  <div class="fs-person-head">
                    <span class="fs-step-dot">1</span>
                    <strong>{{ mode === 'couple' ? ui.person1Couple : ui.person1Solo }}</strong>
                    <span
                      v-if="mode === 'couple' && (ownerRole === 'p1' || ownerRole === 'both')"
                      class="fs-owner-tag"
                    >
                      {{ ownerRole === 'both' ? ui.coOwnerShort : ui.primaryOwnerShort }}
                    </span>
                  </div>

                  <div class="field" style="margin-bottom: 12px">
                    <label>{{ ui.birthDateLabel }}</label>
                    <div class="dob-triple">
                      <ArchSelect
                        v-model="p1.day"
                        :options="p1DaySelectOptions"
                        :aria-label="ui.dayLabel"
                        variant="segmented"
                        :min-menu-width="150"
                      />
                      <ArchSelect
                        v-model="p1.month"
                        :options="monthSelectOptions"
                        :aria-label="ui.monthLabel"
                        variant="segmented"
                        :min-menu-width="156"
                      />
                      <ArchSelect
                        v-model="p1.year"
                        :options="birthYearSelectOptions"
                        :aria-label="ui.yearLabel"
                        variant="segmented"
                        :min-menu-width="120"
                      />
                    </div>
                  </div>

                  <div class="field" style="margin-bottom: 0">
                    <label>{{ ui.gender }}</label>
                    <div class="gender-toggle">
                      <button type="button" :class="{ 'is-active': p1.gender === 'male' }" @click="p1.gender = 'male'">
                        {{ ui.male }}
                      </button>
                      <button type="button" :class="{ 'is-active': p1.gender === 'female' }" @click="p1.gender = 'female'">
                        {{ ui.female }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Person 2 (Couple Mode) -->
                <div v-if="mode === 'couple'" class="fs-person-box">
                  <div class="fs-person-head">
                    <span class="fs-step-dot fs-step-dot--bronze">2</span>
                    <strong>{{ ui.person2Couple }}</strong>
                    <span
                      v-if="ownerRole === 'p2' || ownerRole === 'both'"
                      class="fs-owner-tag"
                    >
                      {{ ownerRole === 'both' ? ui.coOwnerShort : ui.primaryOwnerShort }}
                    </span>
                  </div>

                  <div class="field" style="margin-bottom: 12px">
                    <label>{{ ui.birthDateLabel }}</label>
                    <div class="dob-triple">
                      <ArchSelect
                        v-model="p2.day"
                        :options="p2DaySelectOptions"
                        :aria-label="ui.dayLabel"
                        variant="segmented"
                        :min-menu-width="150"
                      />
                      <ArchSelect
                        v-model="p2.month"
                        :options="monthSelectOptions"
                        :aria-label="ui.monthLabel"
                        variant="segmented"
                        :min-menu-width="156"
                      />
                      <ArchSelect
                        v-model="p2.year"
                        :options="birthYearSelectOptions"
                        :aria-label="ui.yearLabel"
                        variant="segmented"
                        :min-menu-width="120"
                      />
                    </div>
                  </div>

                  <div class="field" style="margin-bottom: 0">
                    <label>{{ ui.gender }}</label>
                    <div class="gender-toggle">
                      <button type="button" :class="{ 'is-active': p2.gender === 'male' }" @click="p2.gender = 'male'">
                        {{ ui.male }}
                      </button>
                      <button type="button" :class="{ 'is-active': p2.gender === 'female' }" @click="p2.gender = 'female'">
                        {{ ui.female }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Couple Ownership Selector (3 roles) -->
              <div v-if="mode === 'couple'" class="fs-sub-row">
                <label class="fs-sub-label">{{ ui.ownerRoleTitle }}</label>
                <div class="fs-role-grid">
                  <button
                    type="button"
                    class="fs-choice-btn"
                    :class="{ 'is-active': ownerRole === 'p1' }"
                    @click="ownerRole = 'p1'"
                  >
                    <strong>{{ ui.roleP1 }}</strong>
                    <small>{{ ui.roleP1Desc }}</small>
                  </button>
                  <button
                    type="button"
                    class="fs-choice-btn"
                    :class="{ 'is-active': ownerRole === 'p2' }"
                    @click="ownerRole = 'p2'"
                  >
                    <strong>{{ ui.roleP2 }}</strong>
                    <small>{{ ui.roleP2Desc }}</small>
                  </button>
                  <button
                    type="button"
                    class="fs-choice-btn"
                    :class="{ 'is-active': ownerRole === 'both' }"
                    @click="ownerRole = 'both'"
                  >
                    <strong>{{ ui.roleBoth }}</strong>
                    <small>{{ ui.roleBothDesc }}</small>
                  </button>
                </div>
              </div>

              <!-- Purpose Selector (Synced seamlessly with SEO URL Slugs) -->
              <div class="fs-sub-row">
                <label class="fs-sub-label">{{ ui.purposeLabel }}</label>
                <div class="fs-role-grid">
                  <button
                    v-for="p in FENG_SHUI_PURPOSES"
                    :key="`purp-${p.key}`"
                    type="button"
                    class="fs-choice-btn"
                    :class="{ 'is-active': purpose === p.key }"
                    @click="selectPurpose(p)"
                  >
                    <strong class="fs-purpose-btn-title">
                      <Hammer v-if="p.key === 'renovate'" :size="15" />
                      <Armchair v-else-if="p.key === 'interior'" :size="15" />
                      <HomeIcon v-else :size="15" />
                      <span>{{ pickLang(p.shortLabel, lang) }}</span>
                    </strong>
                    <small>{{ pickLang(p.shortDesc, lang) }}</small>
                  </button>
                </div>
              </div>

              <!-- Property Type (House vs Apartment) & Planned Year -->
              <div class="fs-prop-row">
                <div class="fs-prop-col">
                  <label class="fs-sub-label">{{ ui.propertyTypeLabel }}</label>
                  <div class="fs-prop-tabs">
                    <button
                      type="button"
                      class="fs-prop-btn"
                      :class="{ 'is-active': propertyType === 'house' }"
                      @click="propertyType = 'house'"
                    >
                      <HomeIcon :size="16" />
                      <span>{{ ui.propHouse }}</span>
                    </button>
                    <button
                      type="button"
                      class="fs-prop-btn"
                      :class="{ 'is-active': propertyType === 'apartment' }"
                      @click="propertyType = 'apartment'"
                    >
                      <Building2 :size="16" />
                      <span>{{ ui.propApartment }}</span>
                    </button>
                  </div>
                </div>

                <div class="fs-year-col field" style="margin-bottom: 0">
                  <label class="fs-sub-label" style="margin-bottom: 3px">
                    {{ activeYearInputLabel }}
                  </label>
                  <div class="plan-pair">
                    <ArchSelect
                      v-model="buildMonth"
                      :options="planMonthSelectOptions"
                      :aria-label="ui.monthLabel"
                      variant="segmented"
                      :min-menu-width="214"
                    />
                    <ArchSelect
                      v-model="buildYear"
                      :options="buildYearSelectOptions"
                      :aria-label="ui.yearLabel"
                      variant="segmented"
                      :min-menu-width="116"
                    />
                  </div>
                </div>
              </div>

              <!-- Submit Action Button -->
              <div class="fs-submit-bar">
                <span class="fs-lapxuan-tip">
                  <Compass :size="14" /> {{ ui.lapXuanHint }}
                </span>
                <button type="button" class="btn btn--primary fs-submit-btn" @click="runLookup">
                  <Sparkles :size="16" />
                  <span>{{ hasSearched ? ui.btnRecalculate : ui.btnLookup }}</span>
                  <ArrowRight :size="16" />
                </button>
              </div>
            </div>
          </transition>
        </div>

        <!-- ================= STEP 3: RESULTS (ONLY REVEALED AFTER CLICKING LOOKUP) ================= -->
        <transition name="fs-expand">
          <div v-if="hasSearched && mode" ref="resultRef" class="fs-results-root">
            <!-- 3.1 Personal / Couple Profiles & Compatibility -->
            <div class="fs-result-section">
              <div class="fs-result-head">
                <div>
                  <span class="eyebrow">{{ ui.resultProfileEyebrow }}</span>
                  <h2>{{ mode === 'couple' ? ui.resultCoupleHeading : ui.resultSoloHeading }}</h2>
                </div>
                <button type="button" class="btn btn--outline btn--sm" @click="scrollToForm">
                  {{ ui.editInfoBtn }}
                </button>
              </div>

              <div class="fs-profiles-row" :class="{ 'is-couple': mode === 'couple' }">
                <div class="fs-profile-card card-trace card-trace--flat">
                  <div class="fs-profile-badges">
                    <span class="fs-card-tag">{{ mode === 'couple' ? ui.person1Couple : ui.profileTag }}</span>
                    <span class="fs-gender-pill">{{ profile1.gender === 'female' ? ui.female : ui.male }}</span>
                    <span
                      v-if="mode === 'couple' && (ownerRole === 'p1' || ownerRole === 'both')"
                      class="fs-owner-tag"
                    >
                      {{ ownerRole === 'both' ? ui.coOwnerShort : ui.primaryOwnerShort }}
                    </span>
                  </div>
                  <div class="fs-profile-top">
                    <h3>{{ profile1.birthDateText }} · {{ profile1.canChi }}</h3>
                    <span class="fs-el-pill">{{ profile1.elementLabel }}</span>
                  </div>
                  <p v-if="profile1.adjustedByLapXuan" class="fs-lapxuan-note">
                    {{ ui.lapXuanNotePrefix }} {{ profile1.birthDateText }} → {{ profile1.canChi }} ({{ profile1.effectiveYear }})
                  </p>
                  <dl class="fs-meta-list">
                    <div>
                      <dt>{{ ui.napAm }}</dt>
                      <dd>{{ profile1.napAmName }}</dd>
                    </div>
                    <div>
                      <dt>{{ ui.kuaPalace }}</dt>
                      <dd><strong>{{ profile1.trigram }}</strong> · {{ profile1.groupLabel }}</dd>
                    </div>
                    <div v-if="profile1.personality">
                      <dt>{{ ui.lifePathSeason }}</dt>
                      <dd><strong>{{ profile1.personality.lifePathLabel }}</strong> · {{ profile1.personality.seasonLabel }}</dd>
                    </div>
                  </dl>

                  <!-- Personality & Architectural Living Style -->
                  <div v-if="profile1.personality" class="fs-personality-box">
                    <div class="fs-personality-head">
                      <span class="fs-personality-kicker">
                        <Sparkles :size="13" /> {{ ui.personalityHeading }}
                      </span>
                      <strong class="fs-personality-archetype">{{ profile1.personality.archetype }}</strong>
                    </div>
                    <div class="fs-trait-pills">
                      <span v-for="(tr, idx) in profile1.personality.traits" :key="`p1-tr-${idx}`" class="fs-trait-pill">
                        {{ tr }}
                      </span>
                    </div>
                    <p class="fs-personality-text">
                      {{ profile1.personality.summary }} {{ profile1.personality.seasonNuance }}
                    </p>
                    <div class="fs-living-taste">
                      <span class="fs-living-label">{{ ui.livingTasteLabel }}:</span>
                      <span>{{ profile1.personality.livingStyle }}</span>
                    </div>
                  </div>
                </div>

                <div v-if="mode === 'couple' && profile2" class="fs-profile-card card-trace card-trace--flat">
                  <div class="fs-profile-badges">
                    <span class="fs-card-tag fs-card-tag--bronze">{{ ui.person2Couple }}</span>
                    <span class="fs-gender-pill">{{ profile2.gender === 'female' ? ui.female : ui.male }}</span>
                    <span
                      v-if="ownerRole === 'p2' || ownerRole === 'both'"
                      class="fs-owner-tag"
                    >
                      {{ ownerRole === 'both' ? ui.coOwnerShort : ui.primaryOwnerShort }}
                    </span>
                  </div>
                  <div class="fs-profile-top">
                    <h3>{{ profile2.birthDateText }} · {{ profile2.canChi }}</h3>
                    <span class="fs-el-pill">{{ profile2.elementLabel }}</span>
                  </div>
                  <p v-if="profile2.adjustedByLapXuan" class="fs-lapxuan-note">
                    {{ ui.lapXuanNotePrefix }} {{ profile2.birthDateText }} → {{ profile2.canChi }} ({{ profile2.effectiveYear }})
                  </p>
                  <dl class="fs-meta-list">
                    <div>
                      <dt>{{ ui.napAm }}</dt>
                      <dd>{{ profile2.napAmName }}</dd>
                    </div>
                    <div>
                      <dt>{{ ui.kuaPalace }}</dt>
                      <dd><strong>{{ profile2.trigram }}</strong> · {{ profile2.groupLabel }}</dd>
                    </div>
                    <div v-if="profile2.personality">
                      <dt>{{ ui.lifePathSeason }}</dt>
                      <dd><strong>{{ profile2.personality.lifePathLabel }}</strong> · {{ profile2.personality.seasonLabel }}</dd>
                    </div>
                  </dl>

                  <!-- Personality & Architectural Living Style -->
                  <div v-if="profile2.personality" class="fs-personality-box">
                    <div class="fs-personality-head">
                      <span class="fs-personality-kicker">
                        <Sparkles :size="13" /> {{ ui.personalityHeading }}
                      </span>
                      <strong class="fs-personality-archetype">{{ profile2.personality.archetype }}</strong>
                    </div>
                    <div class="fs-trait-pills">
                      <span v-for="(tr, idx) in profile2.personality.traits" :key="`p2-tr-${idx}`" class="fs-trait-pill">
                        {{ tr }}
                      </span>
                    </div>
                    <p class="fs-personality-text">
                      {{ profile2.personality.summary }} {{ profile2.personality.seasonNuance }}
                    </p>
                    <div class="fs-living-taste">
                      <span class="fs-living-label">{{ ui.livingTasteLabel }}:</span>
                      <span>{{ profile2.personality.livingStyle }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Couple Synergy Banner -->
              <div v-if="mode === 'couple' && coupleAnalysis" class="fs-couple-banner">
                <div class="fs-couple-score">
                  <strong>{{ coupleAnalysis.totalScore }}%</strong>
                  <span>{{ ui.harmonyScore }}</span>
                </div>
                <div class="fs-couple-body">
                  <div class="fs-couple-badges">
                    <span class="badge badge--ok">{{ coupleAnalysis.elementRelationLabel }}</span>
                    <span class="badge" :class="coupleAnalysis.sameGroup ? 'badge--ok' : 'badge--warn'">
                      {{ coupleAnalysis.sameGroup ? ui.sameGroupBadge : ui.diffGroupBadge }}
                    </span>
                    <span class="badge badge--muted">{{ activeRoleSummary }}</span>
                  </div>
                  <p>{{ coupleStrategyText }}</p>
                  <p v-if="coupleAnalysis.personalitySynergy" class="fs-couple-synergy">
                    <strong>{{ ui.couplePersonalityLabel }}:</strong> {{ coupleAnalysis.personalitySynergy }}
                  </p>
                </div>
              </div>
            </div>

            <!-- 3.2 DEDICATED HOUSE / APARTMENT DIRECTION BLOCK -->
            <div class="fs-direction-section">
              <div class="fs-direction-section__head">
                <div>
                  <span class="eyebrow">{{ ui.dirBlockEyebrow }}</span>
                  <h2>{{ propertyType === 'apartment' ? ui.aptDirBlockTitle : ui.houseDirBlockTitle }}</h2>
                </div>
                <div class="fs-prop-switch-mini">
                  <button
                    type="button"
                    :class="{ 'is-active': propertyType === 'house' }"
                    @click="propertyType = 'house'"
                  >
                    <HomeIcon :size="14" /> {{ ui.propHouseShort }}
                  </button>
                  <button
                    type="button"
                    :class="{ 'is-active': propertyType === 'apartment' }"
                    @click="propertyType = 'apartment'"
                  >
                    <Building2 :size="14" /> {{ ui.propApartmentShort }}
                  </button>
                </div>
              </div>

              <!-- Dedicated Direction Inputs (Spacious — never truncated!) -->
              <div v-if="propertyType === 'house'" class="fs-dir-selector-bar">
                <div class="field" style="margin-bottom: 0; flex: 1; min-width: 240px">
                  <label>{{ ui.selectHouseDoorDir }}</label>
                  <ArchSelect
                    v-model="selectedHouseDir"
                    :options="houseDirSelectOptions"
                    :aria-label="ui.selectHouseDoorDir"
                  />
                </div>
                <div class="fs-dir-quick-pills">
                  <button
                    v-for="d in DIRECTIONS"
                    :key="`qhd-${d.key}`"
                    type="button"
                    class="fs-qdir-btn"
                    :class="{ 'is-active': effectiveDirKey === d.key }"
                    @click="selectedHouseDir = d.key"
                  >
                    {{ getDirectionLabel(d.key, lang) }}
                  </button>
                </div>
              </div>

              <!-- Apartment Specific Inputs: Balcony + Entry Door + Floor Number -->
              <div v-else class="fs-apt-selector-grid">
                <div class="field" style="margin-bottom: 0">
                  <label>{{ ui.aptBalconyDir }}</label>
                  <ArchSelect
                    v-model="aptBalconyDir"
                    :options="houseDirSelectOptions"
                    :aria-label="ui.aptBalconyDir"
                  />
                </div>
                <div class="field" style="margin-bottom: 0">
                  <label>{{ ui.aptDoorDir }}</label>
                  <ArchSelect
                    v-model="aptDoorDir"
                    :options="aptDoorDirSelectOptions"
                    :aria-label="ui.aptDoorDir"
                  />
                </div>
                <div class="field" style="margin-bottom: 0">
                  <label>{{ ui.aptFloorLabel }}</label>
                  <input
                    v-model="aptFloor"
                    type="number"
                    min="1"
                    max="80"
                    :placeholder="ui.aptFloorPlaceholder"
                  />
                </div>
              </div>

              <!-- Compass (Left) + Selected Direction Evaluation & Floor Numerology (Right) -->
              <div class="fs-main-grid">
                <div class="fs-compass-col">
                  <FengShuiCompass
                    :p1="profile1"
                    :p2="profile2"
                    :couple="coupleAnalysis"
                    :is-couple="mode === 'couple'"
                    :owner-role="ownerRole"
                    v-model:view-mode="compassViewMode"
                    :selected-dir="effectiveDirKey"
                    :labels="compassLabels"
                    @select-dir="onSelectCompassDir"
                  />
                </div>

                <div class="fs-summary-col">
                  <!-- Direction Evaluation & Contemporary Architectural Remedies -->
                  <div v-if="activeDirEval" class="fs-remedy-card" :class="`is-${activeDirEval.status}`">
                    <div class="fs-remedy-head">
                      <div>
                        <span class="eyebrow" style="margin-bottom: 6px">{{ ui.dirCheckEyebrow }}</span>
                        <h3>
                          <template v-if="propertyType === 'apartment'">
                            {{ ui.aptBalconyPrefix }} {{ activeDirEval.balconyLabel }}
                            <template v-if="activeDirEval.doorLabel">
                              · {{ ui.aptDoorPrefix }} {{ activeDirEval.doorLabel }}
                            </template>
                          </template>
                          <template v-else>
                            {{ ui.houseFacingPrefix }} {{ activeDirEval.dirLabel }}
                          </template>
                          <span class="fs-remedy-tag">{{ dirStatusLabel }}</span>
                        </h3>
                      </div>
                      <div class="fs-stars" :aria-label="`${activeDirEval.stars}/5`">
                        <Star
                          v-for="n in 5"
                          :key="n"
                          :size="17"
                          :fill="n <= activeDirEval.stars ? 'currentColor' : 'none'"
                        />
                      </div>
                    </div>

                    <div class="fs-remedy-meta">
                      <span>
                        <strong>{{ mode === 'couple' ? `${ui.person1Short} (${profile1.birthYear})` : ui.ownerLabel }}:</strong>
                        {{ activeDirEval.p1Star.starLabel }}
                        <template v-if="activeDirEval.doorP1Star">
                          · {{ ui.aptDoorShort }}: {{ activeDirEval.doorP1Star.starShort }}
                        </template>
                      </span>
                      <span v-if="mode === 'couple' && activeDirEval.p2Star">
                        <strong>{{ ui.person2Short }} ({{ profile2.birthYear }}):</strong>
                        {{ activeDirEval.p2Star.starLabel }}
                        <template v-if="activeDirEval.doorP2Star">
                          · {{ ui.aptDoorShort }}: {{ activeDirEval.doorP2Star.starShort }}
                        </template>
                      </span>
                    </div>

                    <ul class="fs-remedy-list">
                      <li v-for="(tip, idx) in activeDirEval.remedyTips" :key="idx">
                        <CheckCircle2 :size="16" />
                        <span>{{ tip }}</span>
                      </li>
                    </ul>
                  </div>

                  <!-- Overall Executive Verdict ("Should you choose this option?") -->
                  <div
                    v-if="overallVerdict"
                    class="fs-verdict-card"
                    :class="`is-${overallVerdict.tier}`"
                  >
                    <div class="fs-verdict-head">
                      <div>
                        <span class="eyebrow" style="margin-bottom: 4px">{{ ui.overallVerdictEyebrow }}</span>
                        <div class="fs-verdict-title-row">
                          <h3>{{ ui.overallVerdictTitle }}</h3>
                          <span class="fs-verdict-pill">{{ overallVerdict.decisionBadge }}</span>
                        </div>
                      </div>
                      <div class="fs-verdict-score">
                        <strong>{{ overallVerdict.score }}</strong>
                        <span>/100</span>
                      </div>
                    </div>

                    <div class="fs-verdict-checks">
                      <div
                        v-for="(ck, idx) in overallVerdict.checks"
                        :key="`vc-${idx}`"
                        class="fs-vcheck-chip"
                        :class="`is-${ck.tone}`"
                      >
                        <small>{{ ck.label }}</small>
                        <strong>{{ ck.value }}</strong>
                      </div>
                    </div>

                    <p class="fs-verdict-summary">{{ overallVerdict.summary }}</p>
                  </div>

                  <!-- Apartment Floor Numerology Box -->
                  <div v-if="propertyType === 'apartment' && floorEval" class="fs-floor-card">
                    <div class="fs-floor-head">
                      <strong><Building2 :size="15" /> {{ ui.floorBoxTitle }}</strong>
                      <span class="badge badge--ok">
                        {{ ui.bestFloorDigits }}: {{ floorEval.bestDigitsText }}
                      </span>
                    </div>
                    <p v-if="floorEval.hasFloor" class="fs-floor-verdict" :class="{ 'is-warn': !floorEval.good }">
                      <strong>{{ ui.floorPrefix }} {{ floorEval.floorNum }}</strong>
                      ({{ ui.elementPrefix }} {{ floorEval.floorElLabel }}) — {{ floorEval.verdict }}
                    </p>
                    <p v-else class="fs-floor-hint">
                      {{ ui.floorEmptyHint }} ({{ floorEval.bestDigitsText }}).
                    </p>
                  </div>
                </div>
              </div>

              <!-- Full-Width 4 Auspicious & 4 Unfavorable Directions Grid -->
              <div class="fs-dirs-block">
                <div class="fs-dirs-head">
                  <h4>{{ propertyType === 'apartment' ? ui.aptGoodDirsTitle : ui.goodDirsTitle }}</h4>
                  <small>{{ ui.clickDirHint }}</small>
                </div>
                <div class="fs-dirs-grid">
                  <button
                    v-for="d in activeDisplayGoodDirs"
                    :key="`g-${d.key}`"
                    type="button"
                    class="fs-dir-chip is-good card-trace card-trace--sm"
                    :class="{ 'is-selected': effectiveDirKey === d.key }"
                    @click="onSelectCompassDir(d.key)"
                  >
                    <div class="fs-dir-chip__top">
                      <strong>{{ d.dirLabel }}</strong>
                      <span class="fs-star-badge">{{ d.starShort }}</span>
                    </div>
                    <small>{{ d.starDesc }}</small>
                  </button>
                </div>

                <h4 class="fs-bad-heading">{{ ui.badDirsTitle }}</h4>
                <div class="fs-dirs-grid fs-bad-grid">
                  <button
                    v-for="d in activeDisplayBadDirs"
                    :key="`b-${d.key}`"
                    type="button"
                    class="fs-dir-chip is-bad card-trace card-trace--sm card-trace--danger"
                    :class="{ 'is-selected': effectiveDirKey === d.key }"
                    @click="onSelectCompassDir(d.key)"
                  >
                    <div class="fs-dir-chip__top">
                      <strong>{{ d.dirLabel }}</strong>
                      <span class="fs-star-badge fs-star-badge--bad">{{ d.starShort }}</span>
                    </div>
                    <small>{{ d.starDesc }}</small>
                  </button>
                </div>
              </div>
            </div>

            <!-- 3.25 Purpose-Tailored Architectural / Renovation / Interior Action Checklist -->
            <div v-if="purposeChecklist.length" class="fs-checklist-card">
              <div class="fs-checklist-head">
                <div>
                  <span class="eyebrow">{{ ui.checklistEyebrow }}</span>
                  <h2 class="fs-panel-title" style="margin-bottom: 0">{{ activeChecklistTitle }}</h2>
                </div>
                <div class="fs-prop-switch-mini">
                  <button
                    v-for="p in FENG_SHUI_PURPOSES"
                    :key="`chk-${p.key}`"
                    type="button"
                    :class="{ 'is-active': purpose === p.key }"
                    @click="selectPurpose(p)"
                  >
                    {{ pickLang(p.shortLabel, lang) }}
                  </button>
                </div>
              </div>
              <div class="fs-checklist-grid">
                <div v-for="(item, idx) in purposeChecklist" :key="`ci-${idx}`" class="fs-check-item card-trace card-trace--sm">
                  <span class="fs-check-step">{{ item.priority }}</span>
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.detail }}</p>
                </div>
              </div>
            </div>

            <!-- 3.3 Architectural Space Zoning + Curated Interior Material Palette -->
            <div class="fs-section-split">
              <div class="fs-panel">
                <span class="eyebrow">{{ ui.zoningEyebrow }}</span>
                <h2 class="fs-panel-title">
                  {{ propertyType === 'apartment' ? ui.aptZoningTitle : ui.zoningTitle }}
                </h2>

                <div class="fs-zoning-grid">
                  <div class="fs-zone-box card-trace card-trace--sm">
                    <span class="fs-zone-num">01</span>
                    <h4>{{ propertyType === 'apartment' ? ui.zoneAptBalcony : ui.zoneDoor }}</h4>
                    <strong class="fs-zone-dir">{{ primaryRecommendedDir.dirLabel }}</strong>
                    <p>{{ propertyType === 'apartment' ? ui.zoneAptBalconyDesc : ui.zoneDoorDesc }}</p>
                  </div>
                  <div class="fs-zone-box card-trace card-trace--sm">
                    <span class="fs-zone-num">02</span>
                    <h4>{{ ui.zoneKitchen }}</h4>
                    <strong class="fs-zone-dir">
                      {{ ui.sitAt }} {{ primaryPerson.kitchenBaseDir.dirLabel }} · {{ ui.faceTo }} {{ primaryPerson.bestDir.dirLabel }}
                    </strong>
                    <p>{{ ui.zoneKitchenDesc }}</p>
                  </div>
                  <div class="fs-zone-box card-trace card-trace--sm">
                    <span class="fs-zone-num">03</span>
                    <h4>{{ ui.zoneBedroom }}</h4>
                    <strong class="fs-zone-dir">{{ bedroomTargetDir.dirLabel }}</strong>
                    <p>{{ mode === 'couple' && coupleAnalysis && !coupleAnalysis.sameGroup ? ui.zoneBedroomCoupleDesc : ui.zoneBedroomDesc }}</p>
                  </div>
                  <div class="fs-zone-box card-trace card-trace--sm">
                    <span class="fs-zone-num">04</span>
                    <h4>{{ ui.zoneStudy }}</h4>
                    <strong class="fs-zone-dir">{{ primaryPerson.clarityDir.dirLabel }} · {{ primaryPerson.harmonyDir.dirLabel }}</strong>
                    <p>{{ ui.zoneStudyDesc }}</p>
                  </div>
                </div>
              </div>

              <div class="fs-panel">
                <span class="eyebrow">{{ ui.paletteEyebrow }}</span>
                <h2 class="fs-panel-title">{{ ui.paletteTitle }}</h2>

                <p v-if="mode === 'couple' && coupleAnalysis?.bridgeElement" class="fs-bridge-note">
                  <Sparkles :size="15" />
                  <span>
                    {{ ui.bridgePrefix }}
                    <strong>{{ pickLang(coupleAnalysis.bridgeElement.label, lang) }}</strong>
                    — {{ ui.bridgeSuffix }}
                  </span>
                </p>

                <div class="fs-swatch-grid">
                  <div v-for="sw in activeSwatches" :key="sw.hex" class="fs-swatch-card card-trace card-trace--sm">
                    <span class="fs-swatch-color" :style="{ background: sw.hex }"></span>
                    <div class="fs-swatch-meta">
                      <strong>{{ pickLang(sw.name, lang) }}</strong>
                      <small>{{ sw.hex }}</small>
                    </div>
                  </div>
                </div>

                <div class="fs-mat-box">
                  <strong>{{ ui.materialsLabel }}</strong>
                  <p>{{ activeMaterialsText }}</p>
                </div>
                <div class="fs-mat-box fs-mat-box--avoid">
                  <strong>{{ ui.avoidLabel }}</strong>
                  <p>{{ pickLang(primaryPerson.element.avoidColors, lang) }}</p>
                </div>
              </div>
            </div>

            <!-- 3.4 Auspicious Construction / Renovation / Interior Year Checker -->
            <div class="fs-year-card">
              <div class="fs-year-head">
                <div>
                  <span class="eyebrow">{{ ui.yearCheckEyebrow }}</span>
                  <h2 class="fs-panel-title" style="margin-bottom: 4px">
                    {{ activeYearSectionTitle }} {{ safeBuildYear }}
                  </h2>
                </div>
                <div class="fs-year-picks">
                  <span>{{ ui.nextGoodYears }}:</span>
                  <button
                    v-for="y in suggestedGoodYears"
                    :key="y"
                    type="button"
                    class="fs-year-pill"
                    :class="{ 'is-active': safeBuildYear === y }"
                    @click="buildYear = y"
                  >
                    {{ y }}
                  </button>
                </div>
              </div>

              <div v-if="purpose === 'interior'" class="fs-interior-timing-note">
                <CheckCircle2 :size="17" />
                <div>
                  <strong>{{ ui.interiorTimingBadge }}</strong>
                  <span>{{ ui.interiorTimingDesc }}</span>
                </div>
              </div>
              <div v-else-if="purpose === 'renovate'" class="fs-renovate-timing-note">
                <Sparkles :size="16" />
                <span>{{ ui.renovateTimingDesc }}</span>
              </div>

              <div class="fs-year-grid" :class="{ 'is-couple': mode === 'couple' }">
                <div class="fs-year-person">
                  <div class="fs-year-person__head">
                    <strong>
                      {{ mode === 'couple' ? ui.person1Couple : ui.ownerLabel }} — {{ profile1.birthDateText }}
                      ({{ buildCheck1.lunarAge }} {{ ui.lunarAgeUnit }})
                    </strong>
                    <span class="badge" :class="buildCheck1.isGreat ? 'badge--ok' : 'badge--warn'">
                      {{ buildCheck1.isGreat ? ui.yearGreat : ui.yearCaution }}
                    </span>
                  </div>
                  <div class="fs-trifecta">
                    <div class="fs-tri-item" :class="buildCheck1.tamTaiBad ? 'is-bad' : 'is-ok'">
                      <span>{{ ui.tamTai }}</span>
                      <strong>{{ buildCheck1.tamTaiBad ? ui.violated : ui.clear }}</strong>
                    </div>
                    <div class="fs-tri-item" :class="buildCheck1.kimLauBad ? 'is-bad' : 'is-ok'">
                      <span>{{ ui.kimLau }}</span>
                      <strong>{{ buildCheck1.kimLauBad ? buildCheck1.kimLauDetail : ui.clear }}</strong>
                    </div>
                    <div class="fs-tri-item" :class="buildCheck1.hoangOcBad ? 'is-bad' : 'is-ok'">
                      <span>{{ ui.hoangOc }}</span>
                      <strong>{{ buildCheck1.hoangOcLabel }}</strong>
                    </div>
                  </div>
                </div>

                <div v-if="mode === 'couple' && buildCheck2" class="fs-year-person">
                  <div class="fs-year-person__head">
                    <strong>
                      {{ ui.person2Couple }} — {{ profile2.birthDateText }}
                      ({{ buildCheck2.lunarAge }} {{ ui.lunarAgeUnit }})
                    </strong>
                    <span class="badge" :class="buildCheck2.isGreat ? 'badge--ok' : 'badge--warn'">
                      {{ buildCheck2.isGreat ? ui.yearGreat : ui.yearCaution }}
                    </span>
                  </div>
                  <div class="fs-trifecta">
                    <div class="fs-tri-item" :class="buildCheck2.tamTaiBad ? 'is-bad' : 'is-ok'">
                      <span>{{ ui.tamTai }}</span>
                      <strong>{{ buildCheck2.tamTaiBad ? ui.violated : ui.clear }}</strong>
                    </div>
                    <div class="fs-tri-item" :class="buildCheck2.kimLauBad ? 'is-bad' : 'is-ok'">
                      <span>{{ ui.kimLau }}</span>
                      <strong>{{ buildCheck2.kimLauBad ? buildCheck2.kimLauDetail : ui.clear }}</strong>
                    </div>
                    <div class="fs-tri-item" :class="buildCheck2.hoangOcBad ? 'is-bad' : 'is-ok'">
                      <span>{{ ui.hoangOc }}</span>
                      <strong>{{ buildCheck2.hoangOcLabel }}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <p v-if="coupleYearAdvice" class="fs-year-advice">
                <CheckCircle2 :size="16" />
                <span>{{ coupleYearAdvice }}</span>
              </p>

              <!-- Planned Month Evaluation & Best Months in Year -->
              <div class="fs-month-panel">
                <div class="fs-month-head">
                  <div class="fs-month-title">
                    <Calendar :size="15" />
                    <strong>{{ ui.monthEvalTitle }} ({{ safeBuildYear }})</strong>
                  </div>
                  <div class="fs-month-picks">
                    <span>{{ ui.bestMonthsLabel }}:</span>
                    <button
                      v-for="bm in bestMonthsInYear"
                      :key="`bestm-${bm.month}`"
                      type="button"
                      class="fs-year-pill"
                      :class="{ 'is-active': buildMonth === bm.month }"
                      @click="buildMonth = bm.month"
                    >
                      {{ ui.monthShortPrefix }}{{ String(bm.month).padStart(2, '0') }}
                    </button>
                    <ArchSelect
                      v-model="buildMonth"
                      :options="miniMonthSelectOptions"
                      :aria-label="ui.monthLabel"
                      variant="mini"
                      :min-menu-width="156"
                      class="fs-month-mini-select"
                    />
                  </div>
                </div>

                <div v-if="monthEval" class="fs-month-result" :class="`is-${monthEval.tone}`">
                  <div class="fs-month-result__top">
                    <strong>{{ monthEval.monthHeading }}</strong>
                    <span class="badge" :class="monthEval.good ? 'badge--ok' : 'badge--warn'">
                      {{ monthEval.relationLabel }}
                    </span>
                  </div>
                  <p class="fs-month-tip">{{ monthEval.practicalTip }}</p>
                </div>
                <p v-else class="fs-month-hint">
                  {{ ui.monthEmptyHint }}
                  <strong>
                    {{ bestMonthsInYear.map((b) => `${ui.monthPrefix} ${String(b.month).padStart(2, '0')}`).join(', ') }}
                  </strong>.
                </p>
              </div>
            </div>

            <!-- 3.5 High-Conversion Consultation & Zalo Lead Capture -->
            <div class="fs-cta-band">
              <div class="fs-cta-text">
                <span class="eyebrow" style="color: var(--bronze-bright)" data-cms-field="fengShuiPage.ctaEyebrow">
                  {{ pg.ctaEyebrow }}
                </span>
                <h2 data-cms-field="fengShuiPage.ctaTitle">{{ pg.ctaTitle }}</h2>
                <p data-cms-field="fengShuiPage.ctaDesc">{{ pg.ctaDesc }}</p>

                <!-- Quick 1-field Zalo report request so tool users leave their Zalo right away -->
                <form v-if="!fsQuickSent" class="fs-zalo-quick" @submit.prevent="submitFengShuiZaloQuick">
                  <input
                    v-model="fsQuickPhone"
                    type="tel"
                    required
                    placeholder="Nhập SĐT / Zalo nhận bản phân tích & bố trí mặt bằng..."
                  />
                  <button type="submit" class="btn btn--bronze" :disabled="fsQuickSending">
                    {{ fsQuickSending ? 'Đang gửi...' : 'Nhận qua Zalo miễn phí' }} <ArrowRight :size="15" />
                  </button>
                </form>
                <div v-else class="fs-zalo-quick-ok">
                  <CheckCircle2 :size="17" />
                  <span>
                    Đã lưu kết quả phong thủy &amp; gửi cho KTS! Chúng tôi sẽ nhắn Zalo
                    <strong>{{ fsQuickPhone }}</strong> trong 30 phút.
                  </span>
                </div>
              </div>
              <div class="fs-cta-actions">
                <a
                  :href="fsZaloUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn fs-zalo-btn"
                  @click="trackEvent('click_zalo', { source: 'feng_shui_result' })"
                >
                  <SocialPlatformIcon platform="zalo" :size="16" /> Chat Zalo ngay
                </a>
                <button
                  type="button"
                  class="btn btn--outline-light"
                  data-cms-field="fengShuiPage.ctaBtn"
                  @click="requestFengShuiConsult"
                >
                  {{ pg.ctaBtn }} <ArrowRight :size="16" />
                </button>
              </div>
            </div>

            <!-- 3.6 Recommended PH47 Projects -->
            <div v-if="suggestedProjects.length" class="fs-related-block">
              <div class="section-head">
                <div>
                  <span class="eyebrow">{{ ui.suggestedEyebrow }}</span>
                  <h2 class="section-title">{{ ui.suggestedTitle }}</h2>
                </div>
                <RouterLink :to="lp('/du-an')" class="btn btn--outline">
                  {{ t('ctaAllProjects') }} <ArrowUpRight :size="16" />
                </RouterLink>
              </div>
              <div class="grid-3">
                <article v-for="prj in suggestedProjects" :key="prj.id" class="arch-card">
                  <RouterLink
                    :to="lp(`/du-an/${prj.slug}`)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="arch-card__media"
                  >
                    <img :src="toCardThumbUrl(prj.coverImage, 720)" :alt="prj.coverAlt || field(prj, 'title')" loading="lazy" decoding="async" />
                    <span class="arch-card__badge">{{ prj.categoryName }}</span>
                  </RouterLink>
                  <div class="arch-card__body">
                    <div class="arch-card__meta">
                      <span v-if="prj.style">{{ prj.style }}</span>
                      <span v-if="prj.area">· {{ prj.area }}</span>
                    </div>
                    <h3 class="arch-card__title">
                      <RouterLink :to="lp(`/du-an/${prj.slug}`)" target="_blank" rel="noopener noreferrer">
                        {{ field(prj, 'title') }}
                      </RouterLink>
                    </h3>
                    <p class="arch-card__desc">{{ field(prj, 'summary') }}</p>
                    <div class="arch-card__foot">
                      <span style="color: var(--ink-subtle)">{{ prj.scale }}</span>
                      <RouterLink
                        :to="lp(`/du-an/${prj.slug}`)"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn--ghost"
                      >
                        {{ t('ctaViewProject') }} <ArrowRight :size="14" />
                      </RouterLink>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </transition>

        <!-- Always-visible SEO FAQ Accordion (Matches FAQPage JSON-LD) -->
        <div v-if="faqItems.length" class="fs-faq-block" v-reveal>
          <span class="eyebrow">FAQ</span>
          <h2 class="section-title" style="margin-bottom: 18px">{{ t('faqHeading') }}</h2>
          <div class="fs-faq-list" data-cms-field="fengShuiPage.faqs">
            <details v-for="(faq, idx) in faqItems" :key="idx" class="fs-faq-item" :open="idx === 0">
              <summary>{{ faq.q }}</summary>
              <p>{{ faq.a }}</p>
            </details>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick, watchEffect } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  User,
  Users,
  Compass,
  Home as HomeIcon,
  Building2,
  Hammer,
  Armchair,
  Calendar,
  Star,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
} from 'lucide-vue-next'
import FengShuiCompass from '../components/FengShuiCompass.vue'
import PageBanner from '../components/PageBanner.vue'
import ArchSelect from '../components/ArchSelect.vue'
import SocialPlatformIcon from '../components/SocialPlatformIcon.vue'
import { useSiteStore, openConsultation, submitLead } from '../services/cmsService.js'
import { trackEvent, getPrimaryZaloUrl } from '../utils/tracking.js'
import { applyPageHead, getEffectiveOrigin } from '../composables/useHead.js'
import { useI18n } from '../composables/useI18n.js'
import { buildFengShuiJsonLd } from '../../shared/blogSeo.js'
import { toCardThumbUrl } from '../../shared/perfHelpers.js'
import {
  FENG_SHUI_PURPOSES,
  getFengShuiPurposeBySlug,
  getFengShuiPurposeByKey,
  buildPurposeActionChecklist,
} from '../../shared/fengShuiPurposes.js'
import {
  DIRECTIONS,
  daysInGregorianMonth,
  pickLang,
  getDirectionLabel,
  calculatePersonProfile,
  analyzeCoupleCompatibility,
  evaluateHouseDirection,
  evaluateApartmentDirection,
  evaluateFloorElement,
  evaluateOverallVerdict,
  evaluateBuildYear,
  evaluateBuildMonth,
  findBestMonthsInYear,
  findNextGoodBuildYears,
} from '../../shared/fengShui.js'

const route = useRoute()
const router = useRouter()
const store = useSiteStore()
const { lang, pageContent, t, lp, field } = useI18n()

const bannerMedia = computed(() => {
  const custom = store.settings.pageBanners?.fengshui
  if (custom?.image) {
    return { image: custom.image, focal: custom.focal || null }
  }
  return { image: store.settings.heroImage || '', focal: store.settings.heroImageFocal || null }
})

const isPreview =
  typeof window !== 'undefined' &&
  (Boolean(window.__PH47_PREVIEW_MODE__) || window.location.search.includes('__preview=1'))

const currentYear = new Date().getFullYear()
const yearOptions = Array.from({ length: 86 }, (_, i) => 2015 - i) // 2015 down to 1930
const buildYearOptions = Array.from({ length: 22 }, (_, i) => 2024 + i) // 2024..2045

// Progressive flow: starts clean with only Solo vs Couple choice (auto-opened only inside Admin Live Preview)
const mode = ref(isPreview ? 'couple' : '')
const hasSearched = ref(isPreview)

// Route-synced Purpose Silo ('build' | 'renovate' | 'interior')
const routePurposeObj = computed(() => getFengShuiPurposeBySlug(route.params.purposeSlug))
const purpose = ref(routePurposeObj.value?.key || 'build')

watch(
  () => route.params.purposeSlug,
  (slug) => {
    const matched = getFengShuiPurposeBySlug(slug)
    if (matched) purpose.value = matched.key
    else if (!slug) purpose.value = 'build'
  },
)

const activePurposeObj = computed(() => getFengShuiPurposeByKey(purpose.value))

function selectPurpose(target) {
  if (!target) return
  purpose.value = target.key
  const nextUrl = lp(target.basePath)
  if (!isPreview && route.path !== nextUrl) {
    router.replace(nextUrl)
  }
}

async function onBannerPurposeClick(target) {
  if (target) purpose.value = target.key
  await nextTick()
  formTopRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const p1 = reactive({ day: 15, month: 6, year: 1992, gender: 'male' })
const p2 = reactive({ day: 18, month: 9, year: 1994, gender: 'female' })
const ownerRole = ref('p1') // 'p1' | 'p2' | 'both'
const propertyType = ref('house') // 'house' | 'apartment'
const buildMonth = ref(0) // 0 = All year (auto suggest best months) | 1..12
const buildYear = ref(currentYear)

// Dedicated Direction Block states (configured after lookup)
const selectedHouseDir = ref('')
const aptBalconyDir = ref('')
const aptDoorDir = ref('')
const aptFloor = ref('')
const compassViewMode = ref('couple')

const formTopRef = ref(null)
const resultRef = ref(null)

const p1DaysCount = computed(() => daysInGregorianMonth(p1.month, p1.year))
const p2DaysCount = computed(() => daysInGregorianMonth(p2.month, p2.year))

watch([() => p1.month, () => p1.year], () => {
  if (p1.day > p1DaysCount.value) p1.day = p1DaysCount.value
})
watch([() => p2.month, () => p2.year], () => {
  if (p2.day > p2DaysCount.value) p2.day = p2DaysCount.value
})

const pg = computed(() => pageContent.value.fengShuiPage)
const safeBuildYear = computed(() =>
  Math.min(2045, Math.max(2024, Math.round(Number(buildYear.value) || currentYear))),
)

const profile1 = computed(() => calculatePersonProfile({ ...p1 }, p1.gender, lang.value))
const profile2 = computed(() =>
  mode.value === 'couple' ? calculatePersonProfile({ ...p2 }, p2.gender, lang.value) : null,
)
const coupleAnalysis = computed(() =>
  mode.value === 'couple' && profile2.value
    ? analyzeCoupleCompatibility(profile1.value, profile2.value, lang.value, ownerRole.value)
    : null,
)

const primaryPerson = computed(() => {
  if (mode.value === 'couple' && ownerRole.value === 'p2' && profile2.value) return profile2.value
  return profile1.value
})

const secondaryPerson = computed(() => {
  if (mode.value !== 'couple' || !profile2.value) return null
  return ownerRole.value === 'p2' ? profile1.value : profile2.value
})

const primaryRecommendedDir = computed(() => {
  if (mode.value === 'couple' && coupleAnalysis.value?.bestSharedDirs?.length) {
    return coupleAnalysis.value.bestSharedDirs[0]
  }
  return primaryPerson.value.bestDir
})

const bedroomTargetDir = computed(() => {
  if (mode.value === 'couple' && secondaryPerson.value && coupleAnalysis.value && !coupleAnalysis.value.sameGroup) {
    return secondaryPerson.value.healthDir
  }
  return primaryPerson.value.healthDir
})

const effectiveDirKey = computed(() => {
  if (propertyType.value === 'apartment') {
    return aptBalconyDir.value || primaryRecommendedDir.value?.key || 'N'
  }
  return selectedHouseDir.value || primaryRecommendedDir.value?.key || 'N'
})

const activeDisplayProfile = computed(() => {
  if (mode.value === 'couple') {
    if (compassViewMode.value === 'p2' && profile2.value) return profile2.value
    if (compassViewMode.value === 'p1') return profile1.value
    return primaryPerson.value
  }
  return profile1.value
})

const activeDisplayGoodDirs = computed(() => activeDisplayProfile.value.goodDirections)
const activeDisplayBadDirs = computed(() => activeDisplayProfile.value.badDirections)

const activeDirEval = computed(() => {
  if (propertyType.value === 'apartment') {
    return evaluateApartmentDirection(
      aptBalconyDir.value || primaryRecommendedDir.value?.key,
      aptDoorDir.value,
      profile1.value,
      profile2.value,
      ownerRole.value,
      lang.value,
    )
  }
  return evaluateHouseDirection(
    effectiveDirKey.value,
    profile1.value,
    profile2.value,
    lang.value,
    ownerRole.value,
  )
})

const floorEval = computed(() =>
  evaluateFloorElement(aptFloor.value, profile1.value, profile2.value, ownerRole.value, lang.value),
)

const activeSwatches = computed(() => {
  if (mode.value === 'couple' && coupleAnalysis.value) {
    return coupleAnalysis.value.recommendedSwatches
  }
  return primaryPerson.value.element.swatches
})

const activeMaterialsText = computed(() => {
  if (mode.value === 'couple' && coupleAnalysis.value?.bridgeElement) {
    return pickLang(coupleAnalysis.value.bridgeElement.materials, lang.value)
  }
  return pickLang(primaryPerson.value.element.materials, lang.value)
})

const buildCheck1 = computed(() => evaluateBuildYear(profile1.value.effectiveYear, safeBuildYear.value, lang.value))
const buildCheck2 = computed(() =>
  mode.value === 'couple' && profile2.value
    ? evaluateBuildYear(profile2.value.effectiveYear, safeBuildYear.value, lang.value)
    : null,
)

const monthEval = computed(() =>
  buildMonth.value >= 1 && buildMonth.value <= 12
    ? evaluateBuildMonth(
        buildMonth.value,
        safeBuildYear.value,
        profile1.value,
        profile2.value,
        ownerRole.value,
        purpose.value,
        lang.value,
      )
    : null,
)

const bestMonthsInYear = computed(() =>
  findBestMonthsInYear(
    safeBuildYear.value,
    profile1.value,
    profile2.value,
    ownerRole.value,
    purpose.value,
    lang.value,
    4,
  ),
)

const suggestedGoodYears = computed(() => {
  if (mode.value !== 'couple' || !profile2.value) {
    return findNextGoodBuildYears(profile1.value.effectiveYear, currentYear, 3, lang.value)
  }
  if (ownerRole.value === 'p2') {
    return findNextGoodBuildYears(profile2.value.effectiveYear, currentYear, 3, lang.value)
  }
  if (ownerRole.value === 'p1') {
    return findNextGoodBuildYears(profile1.value.effectiveYear, currentYear, 3, lang.value)
  }
  // Co-owners: prioritize years auspicious for BOTH, fallback to either
  const bothYears = []
  const eitherYears = []
  for (let y = currentYear; y <= currentYear + 18; y += 1) {
    const c1 = evaluateBuildYear(profile1.value.effectiveYear, y, lang.value)
    const c2 = evaluateBuildYear(profile2.value.effectiveYear, y, lang.value)
    if (c1.isGreat && c2.isGreat && bothYears.length < 3) bothYears.push(y)
    else if ((c1.isGreat || c2.isGreat) && eitherYears.length < 3) eitherYears.push(y)
  }
  return [...bothYears, ...eitherYears].slice(0, 3)
})

const overallVerdict = computed(() =>
  evaluateOverallVerdict({
    dirEval: activeDirEval.value,
    coupleAnalysis: coupleAnalysis.value,
    floorEval: propertyType.value === 'apartment' ? floorEval.value : null,
    buildCheck1: buildCheck1.value,
    buildCheck2: buildCheck2.value,
    monthEval: monthEval.value,
    propertyType: propertyType.value,
    purpose: purpose.value,
    suggestedGoodYears: suggestedGoodYears.value,
    primaryPerson: primaryPerson.value,
    safeBuildYear: safeBuildYear.value,
    lang: lang.value,
  }),
)

const purposeChecklist = computed(() =>
  buildPurposeActionChecklist({
    purposeKey: purpose.value,
    propertyType: propertyType.value,
    dirEval: activeDirEval.value,
    primaryPerson: primaryPerson.value,
    bedroomTargetDir: bedroomTargetDir.value,
    coupleAnalysis: coupleAnalysis.value,
    lang: lang.value,
  }),
)

const activeBanner = computed(() => {
  if (routePurposeObj.value) {
    return {
      eyebrow: pickLang(routePurposeObj.value.eyebrow, lang.value),
      title: pickLang(routePurposeObj.value.title, lang.value),
      subtitle: pickLang(routePurposeObj.value.subtitle, lang.value),
      seoTitle: pickLang(routePurposeObj.value.seoTitle, lang.value),
      seoDescription: pickLang(routePurposeObj.value.seoDescription, lang.value),
    }
  }
  return {
    eyebrow: pg.value.eyebrow,
    title: pg.value.title,
    subtitle: pg.value.subtitle,
    seoTitle: pg.value.seoTitle || pg.value.title,
    seoDescription: pg.value.seoDescription || pg.value.subtitle,
  }
})

const activeYearInputLabel = computed(() => {
  if (purpose.value === 'interior') return ui.value.interiorYearLabel
  if (purpose.value === 'renovate') return ui.value.renovateYearLabel
  return propertyType.value === 'apartment' ? ui.value.moveInYearLabel : ui.value.buildYearLabel
})

const activeYearSectionTitle = computed(() => {
  if (purpose.value === 'interior') return ui.value.interiorYearCheckTitle
  if (purpose.value === 'renovate') return ui.value.renovateYearCheckTitle
  return propertyType.value === 'apartment' ? ui.value.aptYearCheckTitle : ui.value.yearCheckTitle
})

const activeChecklistTitle = computed(() => {
  if (purpose.value === 'interior') return ui.value.checklistInteriorTitle
  if (purpose.value === 'renovate') return ui.value.checklistRenovateTitle
  return ui.value.checklistBuildTitle
})

const suggestedProjects = computed(() =>
  store.projects.filter((p) => p.status !== 'draft' && p.status !== 'hidden').slice(0, 3),
)

const faqItems = computed(() => {
  if (routePurposeObj.value) {
    const spokeFaqs =
      routePurposeObj.value.faqs?.[lang.value] ||
      routePurposeObj.value.faqs?.vi ||
      routePurposeObj.value.faqs?.en ||
      []
    if (spokeFaqs.length) return spokeFaqs
  }
  return Array.isArray(pg.value?.faqs) ? pg.value.faqs.filter((f) => f?.q && f?.a) : []
})

function chooseMode(nextMode) {
  if (mode.value !== nextMode) {
    mode.value = nextMode
    hasSearched.value = false
    selectedHouseDir.value = ''
    aptBalconyDir.value = ''
    aptDoorDir.value = ''
    compassViewMode.value = nextMode === 'couple' ? 'couple' : 'p1'
  }
}

async function runLookup() {
  hasSearched.value = true
  await nextTick()
  resultRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function scrollToForm() {
  formTopRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function onSelectCompassDir(dirKey) {
  if (propertyType.value === 'apartment') {
    aptBalconyDir.value = dirKey
  } else {
    selectedHouseDir.value = dirKey
  }
}

const FS_UI = {
  vi: {
    step1Title: 'Chọn đối tượng tra cứu',
    step1Sub: 'Bấm chọn 1 Người hoặc Cặp đôi để mở bảng nhập ngày tháng năm sinh.',
    step2Title: 'Nhập ngày sinh & loại hình nhà ở',
    step2Sub: 'Hệ thống tự quy đổi chính xác theo tiết Lập Xuân (04/02 Dương lịch) chuẩn Bát Trạch Minh Cảnh.',
    modeSolo: '1 Người (Gia chủ đơn)',
    modeSoloDesc: 'Xem hướng nhà, căn hộ, màu vật liệu nội thất và năm xây dựng theo tuổi gia chủ.',
    modeCouple: 'Cặp đôi (Vợ & Chồng)',
    modeCoupleDesc: 'Chọn chủ nhà chính hoặc đồng chủ nhà — phân tích độ hòa hợp và hướng tối ưu cho cả hai.',
    person1Solo: 'Thông tin Gia chủ',
    person1Couple: 'Người 1',
    person2Couple: 'Người 2',
    person1Short: 'Người 1',
    person2Short: 'Người 2',
    primaryOwnerShort: 'Chủ nhà chính',
    coOwnerShort: 'Đồng chủ nhà',
    birthDateLabel: 'Ngày / Tháng / Năm sinh (Dương lịch)',
    dayLabel: 'Ngày sinh',
    monthLabel: 'Tháng sinh',
    yearLabel: 'Năm sinh',
    dayPrefix: 'Ngày',
    monthPrefix: 'Tháng',
    gender: 'Giới tính',
    male: 'Nam',
    female: 'Nữ',
    ownerRoleTitle: 'Ai là Chủ nhà (đứng tên / quyết định hướng chính)?',
    roleP1: 'Người 1 là Chủ nhà',
    roleP1Desc: 'Ưu tiên hướng chính theo Người 1, nội thất hỗ trợ Người 2',
    roleP2: 'Người 2 là Chủ nhà',
    roleP2Desc: 'Ưu tiên hướng chính theo Người 2, nội thất hỗ trợ Người 1',
    roleBoth: 'Cả 2 là Đồng chủ nhà',
    roleBothDesc: 'Cân bằng 50/50 — tránh tuyệt đối hướng xung sát cho cả hai',
    propertyTypeLabel: 'Loại hình không gian ở',
    purposeLabel: 'Mục đích thực hiện (mỗi mục có đường dẫn & phân tích chuyên sâu riêng)',
    propHouse: 'Nhà đất (Biệt thự / Nhà phố)',
    propApartment: 'Chung cư / Căn hộ',
    propHouseShort: 'Nhà đất',
    propApartmentShort: 'Chung cư',
    buildYearLabel: 'Tháng / Năm dự kiến xây nhà',
    renovateYearLabel: 'Tháng / Năm dự kiến sửa nhà',
    interiorYearLabel: 'Tháng / Năm dự kiến làm nội thất',
    moveInYearLabel: 'Tháng / Năm dự kiến nhận nhà / làm nội thất',
    allYearOpt: 'Cả năm (Gợi ý tháng đẹp)',
    allYearShort: 'Cả năm',
    monthShortPrefix: 'T',
    monthEvalTitle: 'Đánh giá Tháng khởi công / thi công đẹp',
    bestMonthsLabel: 'Tháng đẹp nhất',
    monthEmptyHint: 'Chạm vào 1 tháng bất kỳ bên trên để kiểm tra Xung – Hợp địa chi & tiến độ thi công. Các tháng thuận nhất năm nay:',
    checklistEyebrow: 'LỘ TRÌNH THỰC HIỆN ĐỀ XUẤT',
    checklistBuildTitle: '3 Bước ưu tiên khi Xây nhà mới chuẩn Phong thủy',
    checklistRenovateTitle: '3 Hạng mục ưu tiên khi Sửa nhà & Cải tạo không gian',
    checklistInteriorTitle: '3 Hạng mục ưu tiên khi Làm Nội thất & Sửa nhẹ (Không đập phá)',
    renovateYearCheckTitle: 'Kiểm tra tuổi sửa nhà / cải tạo lớn năm',
    interiorYearCheckTitle: 'Tham khảo tuổi động thổ năm',
    interiorTimingBadge: 'Không cần kiêng nặng Kim Lâu / Hoang Ốc — Làm nội thất được ngay!',
    interiorTimingDesc: 'Thiết kế thi công nội thất nhà ở, thay tủ bếp, sơn sửa và lắp vách trang trí không đụng kết cấu móng mái nên chỉ cần chọn ngày giờ tốt khởi công nhẹ. Bảng Tam Tai, Kim Lâu, Hoang Ốc bên dưới chỉ mang tính tham khảo nếu bạn mở rộng sang đập phá kết cấu.',
    renovateTimingDesc: 'Lưu ý sửa nhà: Nếu có đập tường chịu lực, nâng tầng, đổi mái hoặc dời cửa chính thì nên kiểm tra kỹ tuổi bên dưới (hoặc mượn tuổi). Nếu chỉ sơn sửa & thay nội thất nhẹ, bạn có thể chuyển sang mục "Làm Nội thất / Sửa nhẹ".',
    lapXuanHint: 'Tự động tính chuẩn Lập Xuân · Bát Trạch · Hà Đồ',
    btnLookup: 'Tra cứu Phong thủy Kiến trúc',
    btnRecalculate: 'Cập nhật Kết quả Tra cứu',
    resultProfileEyebrow: 'KẾT QUẢ PHÂN TÍCH BẢN MỆNH',
    resultSoloHeading: 'Hồ sơ Bản mệnh & Cung Phi Gia chủ',
    resultCoupleHeading: 'Hồ sơ Cặp đôi & Mức độ Hòa hợp',
    editInfoBtn: 'Chỉnh sửa thông tin',
    profileTag: 'HỒ SƠ BẢN MỆNH',
    ownerLabel: 'Gia chủ',
    lapXuanNotePrefix: 'Sinh trước tiết Lập Xuân (04/02):',
    napAm: 'Ngũ Hành Nạp Âm',
    kuaPalace: 'Cung Phi Bát Trạch',
    lifePathSeason: 'Số Chủ đạo & Tiết mùa',
    personalityHeading: 'Tính cách & Khí chất',
    livingTasteLabel: 'Gu không gian sống',
    couplePersonalityLabel: 'Cộng hưởng tính cách',
    harmonyScore: 'Độ hòa hợp',
    sameGroupBadge: 'Cùng nhóm Tứ Mệnh',
    diffGroupBadge: 'Đông · Tây Tứ Mệnh khác nhóm',
    dirBlockEyebrow: 'KHỐI TRA CỨU & KIỂM TRA HƯỚNG',
    houseDirBlockTitle: 'Chọn & Đánh giá Hướng Nhà đất',
    aptDirBlockTitle: 'Chọn & Đánh giá Hướng Chung cư / Căn hộ',
    selectHouseDoorDir: 'Chọn hướng cửa chính / mặt tiền nhà đất bạn đang xem',
    autoBestDir: 'Mặc định: Hướng Đại Cát nhất',
    aptBalconyDir: 'Hướng Ban công / Logia (Đón sáng & khí trời)',
    aptDoorDir: 'Hướng Cửa ra vào căn hộ (Tùy chọn)',
    aptDoorOptional: 'Chưa chọn (chỉ xét Ban công)',
    aptFloorLabel: 'Số tầng căn hộ (Tùy chọn — xem Ngũ Hành Hà Đồ)',
    aptFloorPlaceholder: 'VD: 12, 18, 25...',
    goodDirsTitle: '4 Hướng Tốt nên ưu tiên mở cửa chính',
    aptGoodDirsTitle: '4 Hướng Tốt nên ưu tiên cho Ban công & Cửa căn hộ',
    badDirsTitle: '4 Hướng Cần tránh (phù hợp làm WC, kho, tọa bếp)',
    clickDirHint: 'Chạm từng hướng để xoay la bàn & xem phân tích',
    floorBoxTitle: 'Ngũ Hành Số Tầng Căn Hộ (Hà Đồ)',
    bestFloorDigits: 'Đuôi tầng hợp nhất',
    floorPrefix: 'Tầng',
    elementPrefix: 'Hành',
    floorEmptyHint: 'Nhập số tầng ở ô trên để kiểm tra độ hợp mệnh — các tầng có số đuôi đẹp nhất là',
    dirCheckEyebrow: 'ĐÁNH GIÁ HƯỚNG & HÓA GIẢI KIẾN TRÚC',
    overallVerdictEyebrow: 'ĐÁNH GIÁ TỔNG THỂ PH47',
    overallVerdictTitle: 'Kết luận: Nên chọn hay không?',
    houseFacingPrefix: 'Phân tích nhà hướng',
    aptBalconyPrefix: 'Ban công hướng',
    aptDoorPrefix: 'Cửa căn hộ hướng',
    aptDoorShort: 'Cửa',
    statusGreat: 'Đại Cát — Rất Hợp',
    statusGood: 'Cát Lợi — Hợp Tuổi',
    statusMixed: 'Cân bằng Cặp đôi',
    statusRemedy: 'Cần Hóa Giải Nhẹ',
    statusRemedyStrong: 'Nên Hóa Giải Kiến Trúc',
    zoningEyebrow: 'BỐ TRÍ CÔNG NĂNG',
    zoningTitle: 'Định hướng không gian Nhà đất chuẩn Bát Trạch',
    aptZoningTitle: 'Định hướng không gian Căn hộ Chung cư chuẩn Bát Trạch',
    zoneDoor: 'Cửa chính & Mặt tiền',
    zoneDoorDesc: 'Mở đón gió mát & sinh khí tự nhiên, tối ưu ánh sáng cho phòng khách.',
    zoneAptBalcony: 'Ban công & Logia phòng khách',
    zoneAptBalconyDesc: 'Nguồn nạp ánh sáng & khí trời quan trọng nhất của căn hộ trên cao.',
    zoneKitchen: 'Khu Bếp (Tọa Hung Hướng Cát)',
    sitAt: 'Đặt tại',
    faceTo: 'quay về',
    zoneKitchenDesc: 'Đặt bếp ở cung xấu để chế ngự, hướng đứng nấu nhìn về cung tốt.',
    zoneBedroom: 'Phòng ngủ Master & Đầu giường',
    zoneBedroomDesc: 'Ưu tiên cung Thiên Y tăng cường sức khỏe, giấc ngủ sâu và sự hồi phục.',
    zoneBedroomCoupleDesc: 'Xoay phòng ngủ chính về cung Thiên Y của người còn lại để cân bằng năng lượng cặp đôi.',
    zoneStudy: 'Bàn làm việc & Phòng thờ',
    zoneStudyDesc: 'Giúp đầu óc minh mẫn, sự nghiệp vững vàng và gia đạo êm ấm.',
    paletteEyebrow: 'VẬT LIỆU & SẮC ĐỘ NỘI THẤT',
    paletteTitle: 'Bảng màu & Vật liệu kiến trúc hợp bản mệnh',
    bridgePrefix: 'Màu cầu nối trung hòa Ngũ Hành cho cặp đôi: Hành',
    bridgeSuffix: 'giúp không gian êm dịu và dung hòa cả hai mệnh.',
    materialsLabel: 'Vật liệu hoàn thiện đề xuất',
    avoidLabel: 'Tông màu nên tiết chế',
    yearCheckEyebrow: 'XEM TUỔI ĐỘNG THỔ / NHẬP TRẠCH',
    yearCheckTitle: 'Kiểm tra tuổi xây dựng năm',
    aptYearCheckTitle: 'Kiểm tra tuổi nhập trạch / cải tạo căn hộ năm',
    nextGoodYears: 'Các năm đẹp gần nhất',
    lunarAgeUnit: 'tuổi mụ',
    yearGreat: 'Năm Rất Đẹp',
    yearCaution: 'Cần Cân Nhắc',
    tamTai: 'Tam Tai',
    kimLau: 'Kim Lâu',
    hoangOc: 'Hoang Ốc',
    clear: 'Không phạm (Tốt)',
    violated: 'Phạm Tam Tai',
    suggestedEyebrow: 'GỢI Ý THAM KHẢO TỪ PH47',
    suggestedTitle: 'Công trình ứng dụng phong thủy kiến trúc',
    viewCouple: 'Tổng hợp Cặp đôi',
    compassTitle: 'La bàn Bát Trạch Kiến trúc',
    legendGood: 'Hướng Tốt',
    legendMixed: 'Hợp 1/2 người',
    legendBad: 'Cần tránh / Tọa bếp',
    compassHint: 'Bấm trực tiếp vào bất kỳ hướng nào trên la bàn để kiểm tra ngay.',
    mixedGroupShort: 'Đông · Tây cân bằng',
  },
  en: {
    step1Title: 'Choose Profile Type',
    step1Sub: 'Select Solo or Couple to reveal birth date and home configuration.',
    step2Title: 'Enter Birth Date & Property Type',
    step2Sub: 'Automatically calibrated to the Start of Spring (Lập Xuân, Feb 4) per classical Eight Mansions.',
    modeSolo: 'Solo Homeowner',
    modeSoloDesc: 'House or apartment orientation, interior finishes & auspicious build year for one homeowner.',
    modeCouple: 'Couple (2 Partners)',
    modeCoupleDesc: 'Choose primary homeowner or 50/50 co-owners for shared directional harmony.',
    person1Solo: 'Homeowner Details',
    person1Couple: 'Partner 1',
    person2Couple: 'Partner 2',
    person1Short: 'Partner 1',
    person2Short: 'Partner 2',
    primaryOwnerShort: 'Primary Owner',
    coOwnerShort: 'Co-owner',
    birthDateLabel: 'Date of Birth (Gregorian)',
    dayLabel: 'Day',
    monthLabel: 'Month',
    yearLabel: 'Year',
    dayPrefix: 'Day',
    monthPrefix: 'Mo',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    ownerRoleTitle: 'Who is the Primary Homeowner?',
    roleP1: 'Partner 1 is Primary',
    roleP1Desc: 'Main orientation follows Partner 1; interior supports Partner 2',
    roleP2: 'Partner 2 is Primary',
    roleP2Desc: 'Main orientation follows Partner 2; interior supports Partner 1',
    roleBoth: 'Both are Co-owners (50/50)',
    roleBothDesc: 'Equal weight — strictly avoids severe clash for either partner',
    propertyTypeLabel: 'Property Type',
    purposeLabel: 'Project Purpose (Dedicated SEO Guide & Tailored Audit)',
    propHouse: 'Landed House (Villa / Townhouse)',
    propApartment: 'Apartment / Condo',
    propHouseShort: 'Landed House',
    propApartmentShort: 'Apartment',
    buildYearLabel: 'Planned Month / Construction Year',
    renovateYearLabel: 'Planned Month / Renovation Year',
    interiorYearLabel: 'Planned Month / Interior Year',
    moveInYearLabel: 'Planned Month / Move-in Year',
    allYearOpt: 'Full Year (Suggest Best Months)',
    allYearShort: 'Full Yr',
    monthShortPrefix: 'M',
    monthEvalTitle: 'Monthly Timing & Construction Harmony',
    bestMonthsLabel: 'Best Months',
    monthEmptyHint: 'Tap a month above to check Earthly Branch harmony & site conditions. Most favorable months this year:',
    checklistEyebrow: 'CURATED EXECUTION ROADMAP',
    checklistBuildTitle: '3 Priority Steps for Your New Build',
    checklistRenovateTitle: '3 Priority Remodeling Actions for Existing Homes',
    checklistInteriorTitle: '3 Non-Structural Interior Priorities (Zero Demolition)',
    renovateYearCheckTitle: 'Major Renovation Year Check:',
    interiorYearCheckTitle: 'Reference Year Overview:',
    interiorTimingBadge: 'No Strict Groundbreaking Block — Proceed with Interior Fit-Out Anytime!',
    interiorTimingDesc: 'Bespoke furniture, cabinetry, painting, and decorative screens do not alter foundations or roofs, so Kim Lau / Hoang Oc restrictions are relaxed. The table below is shown purely for reference if you later add heavy structural demolition.',
    renovateTimingDesc: 'Renovation note: Check the year carefully if removing structural walls, adding floors, or altering roofs. For light cosmetic updates & bespoke furniture only, switch to "Interior Fit-Out / Refresh".',
    lapXuanHint: 'Start-of-Spring calibrated · Bát Trạch · Hà Đồ',
    btnLookup: 'Analyze Architectural Feng Shui',
    btnRecalculate: 'Update Analysis',
    resultProfileEyebrow: 'PERSONAL ELEMENT & KUA PROFILE',
    resultSoloHeading: 'Homeowner Profile & Eight Mansions',
    resultCoupleHeading: 'Couple Compatibility & Ownership Strategy',
    editInfoBtn: 'Edit Details',
    profileTag: 'PROFILE',
    ownerLabel: 'Homeowner',
    lapXuanNotePrefix: 'Born before Start of Spring (Feb 4):',
    napAm: 'Five-Element Essence',
    kuaPalace: 'Kua Trigram & Group',
    lifePathSeason: 'Life Path & Solar Season',
    personalityHeading: 'Personality & Temperament',
    livingTasteLabel: 'Living Style Affinity',
    couplePersonalityLabel: 'Personality Synergy',
    harmonyScore: 'Synergy',
    sameGroupBadge: 'Same Life Group',
    diffGroupBadge: 'East / West Complementary Pair',
    dirBlockEyebrow: 'ORIENTATION & COMPASS STUDIO',
    houseDirBlockTitle: 'Landed House Direction Assessment',
    aptDirBlockTitle: 'Apartment Balcony, Door & Floor Assessment',
    selectHouseDoorDir: 'Select Main Entrance / Facade Facing Direction',
    autoBestDir: 'Default: Top Auspicious Direction',
    aptBalconyDir: 'Balcony / Loggia Direction (Primary Daylight & Air)',
    aptDoorDir: 'Apartment Entry Door Direction (Optional)',
    aptDoorOptional: 'Not specified (Balcony focus)',
    aptFloorLabel: 'Floor Number (Optional — Hà Đồ Element)',
    aptFloorPlaceholder: 'e.g. 12, 18, 25...',
    goodDirsTitle: '4 Auspicious Directions for Main Entrance',
    aptGoodDirsTitle: '4 Auspicious Directions for Balcony & Entry',
    badDirsTitle: '4 Sectors to Reserve for Utility, WC, or Stove Base',
    clickDirHint: 'Tap any direction to rotate compass & inspect remedies',
    floorBoxTitle: 'Apartment Floor Five-Element Guide (Hà Đồ)',
    bestFloorDigits: 'Best ending digits',
    floorPrefix: 'Floor',
    elementPrefix: 'Element',
    floorEmptyHint: 'Enter your floor number above to evaluate element harmony — ideal ending digits:',
    dirCheckEyebrow: 'ORIENTATION AUDIT & ARCHITECTURAL REMEDIES',
    overallVerdictEyebrow: 'OVERALL PH47 VERDICT',
    overallVerdictTitle: 'Recommendation: Should You Proceed?',
    houseFacingPrefix: 'Facing Analysis:',
    aptBalconyPrefix: 'Balcony:',
    aptDoorPrefix: 'Entry Door:',
    aptDoorShort: 'Door',
    statusGreat: 'Highly Auspicious',
    statusGood: 'Auspicious Match',
    statusMixed: 'Couple Balance Needed',
    statusRemedy: 'Light Remedy Advised',
    statusRemedyStrong: 'Architectural Remedy Advised',
    zoningEyebrow: 'SPATIAL ZONING',
    zoningTitle: 'Landed House Architectural Layout Guide',
    aptZoningTitle: 'Apartment Interior Zoning Guide',
    zoneDoor: 'Main Entrance & Facade',
    zoneDoorDesc: 'Welcome natural airflow, daylight, and strong positive momentum into the living core.',
    zoneAptBalcony: 'Living Balcony & Loggia',
    zoneAptBalconyDesc: 'Primary fresh-air and sunlight portal for high-rise apartment living.',
    zoneKitchen: 'Kitchen (Suppress Bad, Face Good)',
    sitAt: 'Anchor in',
    faceTo: 'face',
    zoneKitchenDesc: 'Place stove base in an unfavorable sector while facing an auspicious direction.',
    zoneBedroom: 'Master Suite & Bedhead',
    zoneBedroomDesc: 'Prioritize Health sector for restorative sleep and daily vitality.',
    zoneBedroomCoupleDesc: 'Orient the master bedhead toward the other partner’s Health sector for couple harmony.',
    zoneStudy: 'Study Desk & Sanctuary',
    zoneStudyDesc: 'Cultivates calm focus, decisive clarity, and lasting family harmony.',
    paletteEyebrow: 'CURATED INTERIOR MATERIALITY',
    paletteTitle: 'Element-Aligned Colors & Architectural Finishes',
    bridgePrefix: 'Mediating Bridge Element for this couple:',
    bridgeSuffix: 'creates serene visual balance across every room.',
    materialsLabel: 'Recommended Architectural Materials',
    avoidLabel: 'Tones to Moderate',
    yearCheckEyebrow: 'TIMING ASSESSMENT',
    yearCheckTitle: 'Construction Year Check:',
    aptYearCheckTitle: 'Move-in / Interior Renovation Check:',
    nextGoodYears: 'Nearest Ideal Years',
    lunarAgeUnit: 'lunar yrs',
    yearGreat: 'Ideal Year',
    yearCaution: 'Check Carefully',
    tamTai: 'Tam Tai Cycle',
    kimLau: 'Kim Lau',
    hoangOc: 'Hoang Oc',
    clear: 'Clear (Favorable)',
    violated: 'In Tam Tai Cycle',
    suggestedEyebrow: 'CURATED BY PH47 DESIGN',
    suggestedTitle: 'Spaces Designed in Spatial Harmony',
    viewCouple: 'Couple Combined',
    compassTitle: 'Architectural Eight-Mansions Compass',
    legendGood: 'Auspicious',
    legendMixed: '1/2 Match',
    legendBad: 'Avoid / Utility',
    compassHint: 'Click any direction directly on the compass to inspect architectural tips.',
    mixedGroupShort: 'East · West Balance',
  },
}

// Graceful localized labels for zh / ko / ja / de inheriting EN structure with localized key terms
const EXTRA_UI_OVERRIDES = {
  zh: {
    step1Title: '选择测算对象',
    step1Sub: '选择单人或夫妻合测后，展开出生日期与户型选项。',
    step2Title: '填写出生日期与物业类型',
    step2Sub: '按传统立春（公历2月4日）精准校对命卦与纳音五行。',
    modeSolo: '单人业主',
    modeSoloDesc: '单人住宅或公寓朝向、色彩材质与建房吉年测算。',
    modeCouple: '夫妻 / 伴侣合测',
    modeCoupleDesc: '支持指定主要户主或双方共同户主（50/50 平衡）。',
    ownerRoleTitle: '户主角色选择',
    roleP1: '第一位为主户主',
    roleP2: '第二位为主户主',
    roleBoth: '双方共同户主',
    propertyTypeLabel: '物业类型',
    purposeLabel: '项目类型（独立风水指南与专属建议）',
    renovateYearLabel: '预计翻新改造年月',
    interiorYearLabel: '预计室内定制年月',
    allYearOpt: '全年（推荐吉月）',
    allYearShort: '全年',
    monthShortPrefix: '月',
    monthEvalTitle: '月度动工与施工节气评估',
    bestMonthsLabel: '推荐吉月',
    monthEmptyHint: '点击上方月份查看地支冲合与施工建议。本年最推荐月份：',
    checklistEyebrow: '专属落地行动清单',
    checklistBuildTitle: '新建住宅三大优先步骤',
    checklistRenovateTitle: '旧房翻新三大核心改造项',
    checklistInteriorTitle: '室内定制三大无损优化项',
    renovateYearCheckTitle: '旧房结构改造年份测算：',
    interiorYearCheckTitle: '参考年份说明：',
    interiorTimingBadge: '无需严忌动土年 — 室内定制随时可推进！',
    interiorTimingDesc: '全屋定制、橱柜更新与软装焕新不触及主体结构，无需受动土忌年束缚；下表仅作涉及拆改主体时的参考。',
    renovateTimingDesc: '改造提示：涉及拆改承重墙、加层或动屋顶时请留意下方年份；仅做轻装软装可切换至“室内软装 / 定制家具”。',
    propHouse: '独栋别墅 / 联排住宅',
    propApartment: '高层公寓 / 商品房',
    propHouseShort: '住宅/别墅',
    propApartmentShort: '公寓',
    btnLookup: '立即测算建筑风水',
    btnRecalculate: '更新测算结果',
    aptDirBlockTitle: '高层公寓朝向与楼层五行分析',
    houseDirBlockTitle: '住宅大门朝向分析',
    aptBalconyDir: '主阳台朝向（采光纳气主位）',
    aptDoorDir: '入户门朝向（可选）',
    aptFloorLabel: '楼层号（可选 — 河图五行）',
    floorBoxTitle: '公寓楼层河图五行',
    bestFloorDigits: '最契合尾数',
    male: '男',
    female: '女',
    lifePathSeason: '生命数与出生季节',
    personalityHeading: '性格气质分析',
    livingTasteLabel: '契合空间品味',
    couplePersonalityLabel: '双人性格共鸣',
    overallVerdictEyebrow: '综合建筑风水结论',
    overallVerdictTitle: '综合评估：是否推荐选用？',
    editInfoBtn: '修改信息',
  },
  ko: {
    step1Title: '진단 대상 선택',
    step1Sub: '1인 또는 부부(커플)를 선택하면 생년월일 입력창이 열립니다.',
    step2Title: '생년월일 및 주거 유형 입력',
    step2Sub: '입춘(양력 2월 4일) 기준으로 팔택 본명궁과 오행을 정밀 계산합니다.',
    modeSolo: '1인 (단독 건축주)',
    modeSoloDesc: '단독주택 또는 아파트 방향·소재·길년 맞춤 진단.',
    modeCouple: '부부 / 커플 (2인)',
    modeCoupleDesc: '주 거주자 지정 또는 공동 명의(50/50 균형) 분석 지원.',
    ownerRoleTitle: '주 거주자(세대주) 기준',
    roleP1: '1인 기준',
    roleP2: '2인 기준',
    roleBoth: '공동 세대주 (50/50)',
    propertyTypeLabel: '주거 형태',
    purposeLabel: '진행 목적 (목적별 맞춤 풍수 분석)',
    renovateYearLabel: '리모델링 예정 월/년',
    interiorYearLabel: '인테리어 예정 월/년',
    allYearOpt: '연간 (길월 추천)',
    allYearShort: '연간',
    monthShortPrefix: '월 ',
    monthEvalTitle: '월별 시공·입주 조화 분석',
    bestMonthsLabel: '추천 길월',
    monthEmptyHint: '위 월 버튼을 눌러 월별 지지 조화와 시공 여건을 확인하세요. 올해 추천 월:',
    checklistEyebrow: '맞춤 실행 체크리스트',
    checklistBuildTitle: '신축 시 우선 실행 3단계',
    checklistRenovateTitle: '집 수리·리모델링 핵심 3항목',
    checklistInteriorTitle: '철거 없는 인테리어 핵심 3항목',
    renovateYearCheckTitle: '리모델링·대수선 길년 진단:',
    interiorYearCheckTitle: '참고 연도 안내:',
    interiorTimingBadge: '건축 흉년 부담 없음 — 바로 인테리어 진행 가능!',
    interiorTimingDesc: '구조 변경 없는 맞춤 가구·도배·마감 인테리어는 착공 흉년 제약이 크지 않습니다. 아래 표는 구조 철거 확장 시 참고용입니다.',
    renovateTimingDesc: '리모델링 안내: 벽체 철거·증축·지붕 변경 시 아래 길년을 참고하세요. 가벼운 인테리어는 "인테리어 / 맞춤 가구"로 전환하세요.',
    propHouse: '단독주택 / 빌라 / 타운하우스',
    propApartment: '아파트 / 콘도',
    propHouseShort: '단독·주택',
    propApartmentShort: '아파트',
    btnLookup: '건축 풍수 진단하기',
    btnRecalculate: '결과 업데이트',
    aptDirBlockTitle: '아파트 발코니·현관 방향 및 층수 진단',
    houseDirBlockTitle: '주택 주출입구 방향 진단',
    aptBalconyDir: '발코니/거실 창 방향 (채광·기류)',
    aptDoorDir: '현관문 방향 (선택)',
    aptFloorLabel: '층수 입력 (선택 — 하도 오행)',
    floorBoxTitle: '아파트 층수 오행 (하도)',
    bestFloorDigits: '추천 끝자리 층수',
    male: '남성',
    female: '여성',
    lifePathSeason: '주수 및 출생 계절',
    personalityHeading: '성격 및 기질 분석',
    livingTasteLabel: '어울리는 공간 취향',
    couplePersonalityLabel: '두 분의 성향 조화',
    overallVerdictEyebrow: 'PH47 종합 풍수 결론',
    overallVerdictTitle: '종합 판단: 선택해도 좋을까요?',
    editInfoBtn: '정보 수정',
  },
  ja: {
    step1Title: '診断対象を選択',
    step1Sub: 'お一人様またはご夫婦・カップルを選ぶと生年月日入力が開きます。',
    step2Title: '生年月日と住居タイプを入力',
    step2Sub: '立春（2月4日）基準で八宅本命卦と納音五行を正確に算出します。',
    modeSolo: 'お一人様（単独）',
    modeSoloDesc: '戸建て・マンションの最適方位、内装素材、吉年を診断。',
    modeCouple: 'ご夫婦・カップル',
    modeCoupleDesc: '主世帯主または共同名義（50/50バランス）で最適方位を分析。',
    ownerRoleTitle: '主世帯主の基準',
    roleP1: '1人目が主世帯主',
    roleP2: '2人目が主世帯主',
    roleBoth: 'お二人共同（50/50）',
    propertyTypeLabel: '住居タイプ',
    purposeLabel: '計画の目的（目的別の専門風水診断）',
    renovateYearLabel: 'リフォーム予定年月',
    interiorYearLabel: '内装・家具予定年月',
    allYearOpt: '通年（好適月を提案）',
    allYearShort: '通年',
    monthShortPrefix: '月',
    monthEvalTitle: '月別の着工・施工バランス診断',
    bestMonthsLabel: '好適な月',
    monthEmptyHint: '上の月を選ぶと干支の調和と施工アドバイスを確認できます。今年の好適月：',
    checklistEyebrow: '優先アクションガイド',
    checklistBuildTitle: '新築で押さえるべき3ステップ',
    checklistRenovateTitle: '大規模改修で優先すべき3項目',
    checklistInteriorTitle: '解体不要の内装・家具優先3項目',
    renovateYearCheckTitle: '大規模リフォーム時期診断：',
    interiorYearCheckTitle: '参考年チェック：',
    interiorTimingBadge: '厳格な着工制限なし — 内装・家具はいつでも実施可能！',
    interiorTimingDesc: '躯体を触らない内装・造作家具は着工吉年の厳しい制限を受けません。下表は構造改修へ広げる場合の参考情報です。',
    renovateTimingDesc: '改修ポイント：壁撤去や増築を伴う場合は下表の吉年をご参照ください。内装中心の場合は「内装・オーダー家具」へ切替可能です。',
    propHouse: '戸建て・ヴィラ',
    propApartment: 'マンション・集合住宅',
    propHouseShort: '戸建て',
    propApartmentShort: 'マンション',
    btnLookup: '建築風水を診断する',
    btnRecalculate: '診断結果を更新',
    aptDirBlockTitle: 'マンション方位（バルコニー・玄関・階数）診断',
    houseDirBlockTitle: '戸建て玄関方位診断',
    aptBalconyDir: 'バルコニー向き（採光・通風）',
    aptDoorDir: '玄関ドア向き（任意）',
    aptFloorLabel: '階数（任意 — 河図五行）',
    floorBoxTitle: 'マンション階数の五行バランス',
    bestFloorDigits: '好適な階数末尾',
    male: '男性',
    female: '女性',
    lifePathSeason: '誕生数・生まれ季節',
    personalityHeading: '性格・気質の傾向',
    livingTasteLabel: '調和する住まいテイスト',
    couplePersonalityLabel: 'お二人の気質バランス',
    overallVerdictEyebrow: 'PH47 総合判定',
    overallVerdictTitle: '総合結論：選ぶべきか？',
    editInfoBtn: '条件を変更',
  },
  de: {
    step1Title: 'Profiltyp wählen',
    step1Sub: 'Wählen Sie Einzelperson oder Paar, um Geburtsdatum & Immobilientyp einzugeben.',
    step2Title: 'Geburtsdatum & Immobilientyp',
    step2Sub: 'Exakte Berechnung nach Frühlingsbeginn (4. Februar) gemäß Acht-Häuser-System.',
    modeSolo: 'Einzelperson',
    modeSoloDesc: 'Ausrichtung, Materialpalette und Baujahr für eine Person.',
    modeCouple: 'Paar (2 Personen)',
    modeCoupleDesc: 'Hauptbewohner wählen oder 50/50 gemeinsame Eigentümer ausbalancieren.',
    ownerRoleTitle: 'Wer ist Hauptbewohner?',
    roleP1: 'Person 1 Hauptbewohner',
    roleP2: 'Person 2 Hauptbewohner',
    roleBoth: 'Beide gleichberechtigt (50/50)',
    propertyTypeLabel: 'Immobilientyp',
    purposeLabel: 'Projektziel (Spezialisierte Analyse & Empfehlung)',
    renovateYearLabel: 'Geplanter Monat / Umbaujahr',
    interiorYearLabel: 'Geplanter Monat / Interior-Jahr',
    allYearOpt: 'Ganzes Jahr (Beste Monate)',
    allYearShort: 'Jahr',
    monthShortPrefix: 'M',
    monthEvalTitle: 'Monats-Timing & Baupraxis',
    bestMonthsLabel: 'Beste Monate',
    monthEmptyHint: 'Wählen Sie oben einen Monat für die Detailanalyse. Besonders günstige Monate in diesem Jahr:',
    checklistEyebrow: 'PRIORITÄTEN-CHECKLISTE',
    checklistBuildTitle: '3 Prioritäten für Ihren Neubau',
    checklistRenovateTitle: '3 Kernmaßnahmen für Umbau & Sanierung',
    checklistInteriorTitle: '3 Interior-Hebel ohne baulichen Umbau',
    renovateYearCheckTitle: 'Umbau-Jahr Prüfung:',
    interiorYearCheckTitle: 'Jahres-Referenz:',
    interiorTimingBadge: 'Keine strengen Baujahr-Sperren — Interior jederzeit startklar!',
    interiorTimingDesc: 'Maßmöbel, Farben und Raumteiler ohne Eingriffe in Statik oder Dach sind zeitlich flexibel. Die Tabelle dient nur als Referenz bei größerem Umbau.',
    renovateTimingDesc: 'Hinweis: Bei Eingriffen in Tragwerk oder Dach das Baujahr unten beachten; für reines Interior auf „Interior & Möbel-Design“ wechseln.',
    propHouse: 'Haus / Villa / Stadthaus',
    propApartment: 'Wohnung / Apartment',
    propHouseShort: 'Haus',
    propApartmentShort: 'Wohnung',
    btnLookup: 'Architektur-Feng-Shui prüfen',
    btnRecalculate: 'Ergebnis aktualisieren',
    aptDirBlockTitle: 'Wohnungs-Ausrichtung (Balkon, Eingang & Etage)',
    houseDirBlockTitle: 'Hausausrichtung prüfen',
    aptBalconyDir: 'Balkon- / Loggia-Richtung (Licht & Luft)',
    aptDoorDir: 'Wohnungseingangstür (Optional)',
    aptFloorLabel: 'Etage (Optional — Elemente-Check)',
    floorBoxTitle: 'Etagen-Element (Hà Đồ)',
    bestFloorDigits: 'Beste Endziffern',
    male: 'Männlich',
    female: 'Weiblich',
    lifePathSeason: 'Lebenszahl & Jahreszeit',
    personalityHeading: 'Persönlichkeit & Charakter',
    livingTasteLabel: 'Passender Wohnstil',
    couplePersonalityLabel: 'Charakter-Harmonie',
    overallVerdictEyebrow: 'PH47 GESAMTFAZIT',
    overallVerdictTitle: 'Empfehlung: Gute Wahl?',
    editInfoBtn: 'Daten ändern',
  },
}

const ui = computed(() => {
  if (FS_UI[lang.value]) return FS_UI[lang.value]
  return { ...FS_UI.en, ...(EXTRA_UI_OVERRIDES[lang.value] || {}) }
})

const p1DaySelectOptions = computed(() =>
  Array.from({ length: p1DaysCount.value }, (_, i) => {
    const d = i + 1
    const pad = String(d).padStart(2, '0')
    return { value: d, label: `${ui.value.dayPrefix} ${pad}`, shortLabel: pad }
  }),
)
const p2DaySelectOptions = computed(() =>
  Array.from({ length: p2DaysCount.value }, (_, i) => {
    const d = i + 1
    const pad = String(d).padStart(2, '0')
    return { value: d, label: `${ui.value.dayPrefix} ${pad}`, shortLabel: pad }
  }),
)
const monthSelectOptions = computed(() =>
  Array.from({ length: 12 }, (_, i) => {
    const m = i + 1
    const pad = String(m).padStart(2, '0')
    return { value: m, label: `${ui.value.monthPrefix} ${pad}`, shortLabel: pad }
  }),
)
const birthYearSelectOptions = yearOptions.map((y) => ({ value: y, label: String(y) }))
const buildYearSelectOptions = buildYearOptions.map((y) => ({ value: y, label: String(y) }))
const planMonthSelectOptions = computed(() => [
  { value: 0, label: ui.value.allYearOpt, shortLabel: ui.value.allYearShort },
  ...Array.from({ length: 12 }, (_, i) => {
    const m = i + 1
    const pad = String(m).padStart(2, '0')
    return { value: m, label: `${ui.value.monthPrefix} ${pad}` }
  }),
])
const miniMonthSelectOptions = computed(() => [
  { value: 0, label: ui.value.allYearShort },
  ...Array.from({ length: 12 }, (_, i) => {
    const m = i + 1
    const pad = String(m).padStart(2, '0')
    return { value: m, label: `${ui.value.monthPrefix} ${pad}` }
  }),
])
const houseDirSelectOptions = computed(() => [
  { value: '', label: `${ui.value.autoBestDir} (${primaryRecommendedDir.value.dirLabel})` },
  ...DIRECTIONS.map((d) => ({ value: d.key, label: getDirectionLabel(d.key, lang.value) })),
])
const aptDoorDirSelectOptions = computed(() => [
  { value: '', label: ui.value.aptDoorOptional },
  ...DIRECTIONS.map((d) => ({ value: d.key, label: getDirectionLabel(d.key, lang.value) })),
])

const compassLabels = computed(() => ({
  viewCouple: ui.value.viewCouple,
  person1: ui.value.person1Short,
  person2: ui.value.person2Short,
  compassTitle: ui.value.compassTitle,
  legendGood: ui.value.legendGood,
  legendMixed: ui.value.legendMixed,
  legendBad: ui.value.legendBad,
  compassHint: ui.value.compassHint,
  harmonyScore: ui.value.harmonyScore,
  mixedGroupShort: ui.value.mixedGroupShort,
}))

const activeRoleSummary = computed(() => {
  if (ownerRole.value === 'both') return ui.value.roleBoth
  if (ownerRole.value === 'p2') return ui.value.roleP2
  return ui.value.roleP1
})

const coupleStrategyText = computed(() => {
  if (!coupleAnalysis.value) return ''
  if (coupleAnalysis.value.sameGroup) {
    return pickLang({
      vi: 'Cả hai cùng một nhóm Trạch Mệnh nên cực kỳ thuận lợi chọn hướng nhà / ban công Đại Cát hợp cho cả hai người.',
      en: 'Both partners share the same directional group, making it effortless to pick an auspicious main facing for both.',
      zh: '双方同属一派命卦，极易选定同时旺及两人的大吉朝向。',
      ko: '두 분 모두 같은 사명 그룹으로 공동 길방을 선정하기 매우 유리합니다.',
      ja: 'お二人とも同じ四命グループのため、共通の吉方位を選びやすい相性です。',
      de: 'Beide Partner gehören zur selben Richtungsgruppe — ideal für gemeinsame Glücksrichtungen.',
    }, lang.value)
  }
  if (ownerRole.value === 'both') {
    return pickLang({
      vi: 'Chế độ Đồng chủ nhà 50/50: hệ thống ưu tiên hướng đạt điểm cân bằng cao nhất, tránh tuyệt đối hướng phạm Tuyệt Mệnh của cả hai và phân bổ công bằng cửa chính / ban công, bếp, phòng ngủ.',
      en: '50/50 Co-owner strategy: maximizes combined balance while strictly avoiding severe clashes for either partner across entrance, balcony, kitchen, and bedroom.',
      zh: '共同户主 50/50 平衡策略：严格避开任一方绝命位，综合平衡大门、阳台、厨房与卧室朝向。',
      ko: '공동 세대주 50/50 균형 전략: 두 분 중 누구에게도 절명(최흉)이 걸리지 않도록 현관·발코니·침실·주방을 조화롭게 배분합니다.',
      ja: '共同名義50/50戦略：双方の絶命方位を避けつつ、玄関・バルコニー・寝室・キッチンをバランス良く配分します。',
      de: '50/50-Balance: Vermeidet strenge Konflikte für beide Partner und verteilt Eingang, Balkon, Küche und Schlafzimmer ausgewogen.',
    }, lang.value)
  }
  const lead = ownerRole.value === 'p2' ? `${ui.value.person2Short} (${profile2.value.birthYear})` : `${ui.value.person1Short} (${profile1.value.birthYear})`
  const support = ownerRole.value === 'p2' ? `${ui.value.person1Short} (${profile1.value.birthYear})` : `${ui.value.person2Short} (${profile2.value.birthYear})`
  return pickLang({
    vi: `Ưu tiên hướng chính theo Chủ nhà (${lead}), đồng thời xoay phòng ngủ chính, bếp và bàn làm việc hỗ trợ cung tốt cho ${support}.`,
    en: `Primary orientation follows ${lead}, while master suite, kitchen, and study are oriented to empower ${support}.`,
    zh: `主朝向优先契合主户主（${lead}），同时通过主卧、厨房与书房朝向精准支持${support}。`,
    ko: `주 방향은 세대주(${lead})를 기준으로 맞추고, 안방·주방·서재로 ${support}의 길방을 보완합니다.`,
    ja: `主方位は世帯主（${lead}）を優先し、主寝室・キッチン・書斎で${support}をサポートします。`,
    de: `Hauptausrichtung folgt ${lead}; Schlafzimmer, Küche und Arbeitsplatz stärken gezielt ${support}.`,
  }, lang.value)
})

const dirStatusLabel = computed(() => {
  const s = activeDirEval.value?.status
  if (s === 'great') return ui.value.statusGreat
  if (s === 'good') return ui.value.statusGood
  if (s === 'mixed') return ui.value.statusMixed
  if (s === 'remedy-strong') return ui.value.statusRemedyStrong
  return ui.value.statusRemedy
})

const coupleYearAdvice = computed(() => {
  if (mode.value !== 'couple' || !buildCheck2.value) return ''
  const c1 = buildCheck1.value.isGreat
  const c2 = buildCheck2.value.isGreat
  if (c1 && c2) {
    return pickLang({
      vi: `Năm ${safeBuildYear.value} cả hai tuổi (${profile1.value.birthYear} & ${profile2.value.birthYear}) đều RẤT ĐẸP — hoàn hảo để khởi công xây dựng hoặc nhập trạch.`,
      en: `In ${safeBuildYear.value}, both partners enjoy an ideal auspicious year — perfect for groundbreaking or moving in.`,
      zh: `${safeBuildYear.value}年双方年龄俱佳，非常适合动土建房或乔迁入宅。`,
      ko: `${safeBuildYear.value}년은 두 분 모두 건축·입주에 매우 좋은 길년입니다.`,
      ja: `${safeBuildYear.value}年はお二人とも好適な吉年にあたります。`,
      de: `${safeBuildYear.value} ist für beide Partner ein hervorragendes Jahr.`,
    }, lang.value)
  }
  if (c1 || c2) {
    const goodOne = c1 ? `${ui.value.person1Short} (${profile1.value.birthYear})` : `${ui.value.person2Short} (${profile2.value.birthYear})`
    return pickLang({
      vi: `Năm ${safeBuildYear.value} tuổi của ${goodOne} RẤT ĐẸP — có thể ưu tiên đứng tuổi tiến hành động thổ, cải tạo hoặc nhập trạch trong năm này.`,
      en: `${goodOne} has an ideal auspicious year in ${safeBuildYear.value} — great to lead construction, renovation, or move-in.`,
      zh: `${safeBuildYear.value}年${goodOne}正值吉年，可优先以其为主导动土或入宅。`,
      ko: `${safeBuildYear.value}년은 ${goodOne}이 매우 좋은 길년이므로 기준으로 진행하시면 좋습니다.`,
      ja: `${safeBuildYear.value}年は${goodOne}が吉年のため、基準として進めると安心です。`,
      de: `${goodOne} hat ${safeBuildYear.value} ein ideales Jahr für Baustart oder Einzug.`,
    }, lang.value)
  }
  return pickLang({
    vi: `Năm ${safeBuildYear.value} cả hai tuổi đều có điểm cần cân nhắc. Bạn có thể khảo sát – thiết kế bản vẽ trước và khởi công/nhập trạch vào năm đẹp gần nhất (${suggestedGoodYears.value.join(', ')}).`,
    en: `Both profiles have cautions in ${safeBuildYear.value}. Consider preparing drawings now and scheduling groundbreaking/move-in for ${suggestedGoodYears.value.join(', ')}.`,
    zh: `${safeBuildYear.value}年双方均需留意，建议先完成设计方案，择吉年（${suggestedGoodYears.value.join('、')}）实施。`,
    ko: `${safeBuildYear.value}년은 두 분 모두 신중한 해입니다. 설계를 먼저 준비하고 길년(${suggestedGoodYears.value.join(', ')})에 진행하세요.`,
    ja: `${safeBuildYear.value}年は慎重な年です。設計を先行し、直近の吉年（${suggestedGoodYears.value.join('・')}）での着工をおすすめします。`,
    de: `In ${safeBuildYear.value} empfiehlt sich die Entwurfsplanung vorab und der Start in ${suggestedGoodYears.value.join(', ')}.`,
  }, lang.value)
})

const fsZaloUrl = computed(() => getPrimaryZaloUrl(store.settings))
const fsQuickPhone = ref('')
const fsQuickSending = ref(false)
const fsQuickSent = ref(false)

function buildFengShuiSummarySubject() {
  const purposeName = pickLang(activePurposeObj.value.shortLabel, 'vi')
  const propText =
    propertyType.value === 'apartment'
      ? `Chung cư (Ban công ${activeDirEval.value?.balconyLabel}${activeDirEval.value?.doorLabel ? ` · Cửa ${activeDirEval.value.doorLabel}` : ''}${aptFloor.value ? ` · Tầng ${aptFloor.value}` : ''})`
      : `Nhà đất (Hướng ${activeDirEval.value?.dirLabel})`
  const whoText =
    mode.value === 'couple' && profile2.value
      ? `Cặp đôi [${activeRoleSummary.value}]: ${profile1.value.birthDateText} (${profile1.value.trigram}) & ${profile2.value.birthDateText} (${profile2.value.trigram})`
      : `Gia chủ ${profile1.value.birthDateText} (${profile1.value.canChi} · ${profile1.value.trigram} ${profile1.value.groupLabel})`
  const timeText =
    buildMonth.value >= 1 && buildMonth.value <= 12
      ? `Tháng ${String(buildMonth.value).padStart(2, '0')}/${safeBuildYear.value}`
      : `Năm ${safeBuildYear.value}`
  return `Tư vấn Phong thủy [${purposeName}] — ${whoText} — ${propText} · Dự kiến ${timeText}`
}

function requestFengShuiConsult() {
  trackEvent('open_consult_modal', { source: 'feng_shui_result' })
  openConsultation(buildFengShuiSummarySubject())
}

async function submitFengShuiZaloQuick() {
  const phone = String(fsQuickPhone.value || '').trim()
  if (!phone) return
  fsQuickSending.value = true
  try {
    const summary = buildFengShuiSummarySubject()
    await submitLead({
      name: `Khách xem Phong thủy (${phone})`,
      phone,
      service: 'Nhận bản phân tích Phong thủy & mặt bằng qua Zalo',
      message: summary,
      sourceUrl: typeof window !== 'undefined' ? window.location.pathname : '/phong-thuy',
      sourceType: 'fengshui',
    })
    fsQuickSent.value = true
  } catch {
    requestFengShuiConsult()
  } finally {
    fsQuickSending.value = false
  }
}

watchEffect(() => {
  const origin = getEffectiveOrigin(store.settings)
  const seoBasePath = routePurposeObj.value ? routePurposeObj.value.basePath : '/phong-thuy'
  const seoPageData = {
    ...pg.value,
    title: activeBanner.value.title,
    subtitle: activeBanner.value.subtitle,
    seoTitle: activeBanner.value.seoTitle,
    seoDescription: activeBanner.value.seoDescription,
    faqs: faqItems.value,
  }
  applyPageHead({
    title: activeBanner.value.seoTitle || activeBanner.value.title,
    description: activeBanner.value.seoDescription || activeBanner.value.subtitle,
    basePath: seoBasePath,
    lang: lang.value,
    settings: store.settings,
    jsonLd: buildFengShuiJsonLd(seoPageData, store.settings, origin, lang.value, {
      basePath: seoBasePath,
      purposeLabel: routePurposeObj.value ? pickLang(routePurposeObj.value.shortLabel, lang.value) : '',
    }),
  })
})
</script>

<style scoped>
/* SEO Silo Purpose Tabs inside Dark Architectural Banner */
.fs-banner-silo {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}

.fs-silo-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border-radius: 999px;
  border: 1px solid rgba(212, 176, 130, 0.34);
  background: rgba(13, 22, 34, 0.56);
  color: var(--ink-on-dark-muted);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  transition: all 0.22s ease;
}

.fs-silo-link:hover {
  border-color: var(--bronze-bright);
  color: var(--ink-on-dark);
  background: rgba(184, 142, 92, 0.22);
}

.fs-silo-link.is-active {
  background: var(--bronze-grad);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 8px 20px rgba(184, 142, 92, 0.28);
}

.fs-silo-lbl-mobile {
  display: none;
}

.fs-purpose-btn-title {
  display: inline-flex !important;
  align-items: center;
  gap: 7px;
}

.fs-purpose-btn-title svg {
  color: var(--bronze);
  flex-shrink: 0;
}

/* Purpose-Specific Execution Checklist Card */
.fs-checklist-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-md);
  padding: 24px 26px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-sm);
}

.fs-checklist-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.fs-checklist-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.fs-check-item {
  padding: 16px 18px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-top: 2px solid var(--border-bronze);
}

.fs-check-step {
  display: inline-block;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--taupe);
  margin-bottom: 6px;
}

.fs-check-item h3 {
  font-family: var(--font-sans);
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--navy);
  margin: 0 0 6px;
  line-height: 1.4;
}

.fs-check-item p {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.58;
  color: var(--ink-muted);
}

.fs-interior-timing-note {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px 16px;
  border-radius: var(--radius-sm);
  background: rgba(31, 122, 74, 0.11);
  border: 1px solid rgba(31, 122, 74, 0.34);
  margin-bottom: 16px;
  font-size: 0.84rem;
  line-height: 1.55;
  color: var(--navy);
}

.fs-interior-timing-note svg {
  color: #1f7a4a;
  flex-shrink: 0;
  margin-top: 2px;
}

.fs-interior-timing-note strong {
  display: block;
  color: #166534;
  margin-bottom: 2px;
}

.fs-renovate-timing-note {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 11px 15px;
  border-radius: var(--radius-sm);
  background: rgba(184, 142, 92, 0.13);
  border: 1px solid var(--border-bronze);
  margin-bottom: 16px;
  font-size: 0.83rem;
  line-height: 1.55;
  color: var(--navy);
}

.fs-renovate-timing-note svg {
  color: var(--bronze);
  flex-shrink: 0;
  margin-top: 2px;
}

.fs-wizard-card {
  scroll-margin-top: calc(var(--header-h) + 16px);
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  border-radius: var(--radius-md);
  padding: 26px 26px;
  box-shadow: var(--shadow-sm);
  margin-bottom: 32px;
}

.fs-step-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 18px;
}

.fs-step-pill {
  min-width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  font-size: 0.78rem;
  font-weight: 800;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.fs-step-pill--bronze {
  background: var(--bronze-grad);
  color: #fff;
}

.fs-step-head h2 {
  font-size: 1.38rem;
  margin: 0 0 3px;
}

.fs-step-head p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--ink-muted);
}

/* Step 1: Audience Cards */
.fs-audience-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.fs-audience-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  text-align: left;
  cursor: pointer;
}

.fs-audience-card.is-active {
  background: var(--bg-surface);
  border-color: var(--bronze);
  box-shadow: 0 0 0 3px rgba(184, 142, 92, 0.18), var(--shadow-sm);
}

@media (any-hover: hover) {
  .fs-audience-card.is-active:hover {
    box-shadow: var(--card-shadow-hover-sm);
  }
}

.fs-audience-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.fs-audience-icon--bronze {
  background: var(--bronze-grad);
  color: #fff;
}

.fs-audience-text {
  flex: 1;
  min-width: 0;
}

.fs-audience-text strong {
  display: block;
  font-size: 1rem;
  font-weight: 700;
  color: var(--navy);
  margin-bottom: 3px;
}

.fs-audience-text small {
  display: block;
  font-size: 0.8rem;
  color: var(--ink-muted);
  line-height: 1.45;
}

.fs-audience-check {
  color: var(--bronze);
  width: 20px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

/* Step 2: Persons + DOB + Role + Property */
.fs-persons-grid {
  display: grid;
  grid-template-columns: minmax(0, 560px);
  gap: 16px;
}

.fs-persons-grid.is-couple {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.fs-person-box {
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 16px 18px;
}

.fs-person-head {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 14px;
  font-size: 0.9rem;
  color: var(--navy);
}

.fs-step-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  font-size: 0.72rem;
  font-weight: 800;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.fs-step-dot--bronze {
  background: var(--bronze-grad);
  color: #fff;
}

.fs-owner-tag {
  margin-left: auto;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(184, 142, 92, 0.18);
  color: var(--taupe);
  font-size: 0.7rem;
  font-weight: 700;
}

.dob-triple {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr) minmax(0, 0.9fr);
  height: 44px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  overflow: hidden;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.dob-triple:hover {
  border-color: var(--border-bronze);
}

.dob-triple:focus-within,
.dob-triple:has(.is-open) {
  border-color: var(--bronze);
  box-shadow: 0 0 0 3px rgba(184, 142, 92, 0.16);
}

.dob-triple :deep(.arch-select + .arch-select) {
  border-left: 1px solid var(--border);
}

.gender-toggle {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 3px;
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  height: 44px;
  transition: border-color 0.2s;
}

.gender-toggle:hover {
  border-color: var(--border-bronze);
}

.gender-toggle button {
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.gender-toggle button.is-active {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  box-shadow: 0 3px 10px rgba(13, 22, 34, 0.14);
}

.fs-sub-row {
  margin-top: 18px;
}

.fs-sub-label {
  display: block;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--navy);
  margin-bottom: 9px;
}

.fs-role-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.fs-choice-btn {
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  border: 1.5px solid var(--border-strong);
  background: var(--bg-cream);
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
}

.fs-choice-btn strong {
  display: block;
  font-size: 0.86rem;
  color: var(--navy);
  margin-bottom: 3px;
}

.fs-choice-btn small {
  display: block;
  font-size: 0.75rem;
  color: var(--ink-muted);
  line-height: 1.4;
}

.fs-choice-btn.is-active {
  background: var(--bg-surface);
  border-color: var(--bronze);
  box-shadow: 0 0 0 2px rgba(184, 142, 92, 0.2);
}

.fs-prop-row {
  display: grid;
  grid-template-columns: minmax(0, 1.32fr) minmax(260px, 0.96fr);
  gap: 16px;
  margin-top: 18px;
  align-items: end;
}

.plan-pair {
  display: grid;
  grid-template-columns: 1.45fr 0.85fr;
  height: 44px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  overflow: hidden;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.plan-pair:hover {
  border-color: var(--border-bronze);
}

.plan-pair:focus-within,
.plan-pair:has(.is-open) {
  border-color: var(--bronze);
  box-shadow: 0 0 0 3px rgba(184, 142, 92, 0.16);
}

.plan-pair :deep(.arch-select + .arch-select) {
  border-left: 1px solid var(--border);
}

.fs-prop-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.fs-prop-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.fs-prop-btn:hover {
  border-color: var(--border-bronze);
}

.fs-prop-btn.is-active {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  border-color: var(--btn-primary-bg);
  box-shadow: 0 6px 16px rgba(13, 22, 34, 0.14);
}

.fs-year-select {
  font-weight: 700 !important;
}

.fs-apt-selector-grid input[type='number']::-webkit-outer-spin-button,
.fs-apt-selector-grid input[type='number']::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.fs-apt-selector-grid input[type='number'] {
  -moz-appearance: textfield;
}

.fs-submit-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
}

.fs-lapxuan-tip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  color: var(--taupe);
  font-weight: 600;
}

.fs-submit-btn {
  padding: 14px 28px;
  font-weight: 800;
}

/* ================= RESULTS AREA ================= */
.fs-results-root {
  scroll-margin-top: calc(var(--header-h) + 20px);
}

.fs-result-section {
  margin-bottom: 28px;
}

.fs-result-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.fs-result-head h2 {
  font-size: clamp(1.55rem, 2.8vw, 2.15rem);
}

.fs-profiles-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
  margin-bottom: 16px;
}

.fs-profiles-row.is-couple {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.fs-profile-card {
  display: flex;
  flex-direction: column;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 18px 20px;
  box-shadow: var(--shadow-sm);
}

.fs-profile-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}

.fs-gender-pill {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--ink-muted);
}

.fs-card-tag {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--taupe);
}

.fs-card-tag--bronze {
  color: var(--bronze);
}

.fs-profile-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.fs-profile-top h3 {
  font-size: 1.24rem;
  color: var(--navy);
}

.fs-el-pill {
  padding: 3px 11px;
  border-radius: 999px;
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  font-size: 0.72rem;
  font-weight: 700;
  flex-shrink: 0;
}

.fs-lapxuan-note {
  margin: 0 0 10px;
  padding: 6px 10px;
  border-radius: 6px;
  background: rgba(184, 142, 92, 0.14);
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--taupe);
}

.fs-meta-list {
  margin: 0;
  display: grid;
  gap: 8px;
  font-size: 0.86rem;
}

.fs-meta-list > div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}

.fs-meta-list dt {
  color: var(--ink-subtle);
}

.fs-meta-list dd {
  margin: 0;
  color: var(--navy);
  text-align: right;
  font-weight: 500;
}

/* Embedded Personality & Living Style Block */
.fs-personality-box {
  margin-top: 14px;
  padding: 14px 15px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-top: 2px solid var(--border-bronze);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.fs-personality-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.fs-personality-kicker {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--taupe);
}

.fs-personality-kicker svg {
  color: var(--bronze);
}

.fs-personality-archetype {
  font-family: var(--font-display);
  font-size: 1.12rem;
  font-weight: 600;
  color: var(--navy);
  line-height: 1.3;
}

.fs-trait-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.fs-trait-pill {
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--navy);
  letter-spacing: 0.02em;
}

.fs-personality-text {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.6;
  color: var(--ink-muted);
}

.fs-living-taste {
  margin-top: auto;
  padding: 9px 12px;
  border-radius: 6px;
  background: var(--bg-surface);
  border-left: 3px solid var(--bronze);
  font-size: 0.81rem;
  line-height: 1.55;
  color: var(--ink-muted);
}

.fs-living-label {
  font-weight: 700;
  color: var(--navy);
  margin-right: 4px;
}

.fs-couple-banner {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 16px 20px;
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  border-left: 4px solid var(--bronze);
  border-radius: var(--radius-md);
}

.fs-couple-score {
  min-width: 82px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--band-dark);
  color: var(--ink-on-dark);
  text-align: center;
  flex-shrink: 0;
}

.fs-couple-score strong {
  display: block;
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--bronze-bright);
  line-height: 1.1;
}

.fs-couple-score span {
  font-size: 0.66rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-on-dark-muted);
}

.fs-couple-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
}

.fs-couple-body p {
  margin: 0;
  font-size: 0.86rem;
  color: var(--ink-muted);
  line-height: 1.55;
}

.fs-couple-synergy {
  margin-top: 8px !important;
  padding-top: 8px;
  border-top: 1px dashed var(--border-bronze);
  color: var(--navy) !important;
}

.fs-couple-synergy strong {
  color: var(--taupe);
}

/* ================= DEDICATED DIRECTION SECTION ================= */
.fs-direction-section {
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  padding: 26px 26px;
  margin-bottom: 28px;
  box-shadow: var(--shadow-sm);
}

.fs-direction-section__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.fs-direction-section__head h2 {
  font-size: clamp(1.45rem, 2.5vw, 1.95rem);
}

.fs-prop-switch-mini {
  display: inline-flex;
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  padding: 3px;
  gap: 3px;
}

.fs-prop-switch-mini button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.fs-prop-switch-mini button.is-active {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
}

.fs-dir-selector-bar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 18px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  margin-bottom: 22px;
}

.fs-dir-quick-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.fs-qdir-btn {
  padding: 6px 13px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--navy);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s;
}

.fs-qdir-btn.is-active,
.fs-qdir-btn:hover {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  border-color: var(--btn-primary-bg);
}

.fs-apt-selector-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  padding: 16px 18px;
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  margin-bottom: 22px;
}

.fs-main-grid {
  display: grid;
  grid-template-columns: minmax(320px, 0.92fr) minmax(0, 1.18fr);
  gap: 24px;
  align-items: stretch;
  margin-bottom: 22px;
}

.fs-compass-col,
.fs-summary-col {
  min-width: 0;
}

.fs-summary-col {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.fs-dirs-block {
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 18px 18px;
}

.fs-dirs-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.fs-dirs-head h4,
.fs-bad-heading {
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--navy);
}

.fs-dirs-head small {
  font-size: 0.75rem;
  color: var(--ink-subtle);
}

.fs-dirs-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.fs-dir-chip {
  text-align: left;
  padding: 12px 13px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-surface);
  cursor: pointer;
}

.fs-dir-chip.is-selected {
  border-color: var(--bronze);
  box-shadow: 0 6px 18px rgba(184, 142, 92, 0.18);
}

.fs-dir-chip__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 5px;
}

.fs-dir-chip__top strong {
  font-size: 0.92rem;
  color: var(--navy);
}

.fs-star-badge {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(31, 122, 74, 0.14);
  color: #1c6b42;
  font-size: 0.7rem;
  font-weight: 700;
}

.fs-dir-chip small {
  display: block;
  font-size: 0.76rem;
  line-height: 1.48;
  color: var(--ink-muted);
}

.fs-bad-heading {
  margin: 18px 0 10px;
  color: #9f3e34;
}

.fs-dir-chip.is-bad {
  border-color: rgba(180, 82, 71, 0.24);
  background: rgba(180, 82, 71, 0.04);
}

.fs-dir-chip.is-bad.is-selected {
  border-color: #b45247;
  background: var(--bg-surface);
  box-shadow: 0 6px 18px rgba(180, 82, 71, 0.16);
}

.fs-dir-chip.is-bad:hover {
  background: var(--bg-surface);
}

@media (any-hover: hover) {
  .fs-dir-chip.is-selected:hover,
  .fs-dir-chip.is-bad.is-selected:hover {
    box-shadow: var(--trace-shadow);
  }
}

.fs-star-badge--bad {
  background: rgba(180, 82, 71, 0.14);
  color: #9f3e34;
}

/* Apartment Floor Numerology Card */
.fs-floor-card {
  margin-top: 0;
  padding: 15px 18px;
  border-radius: var(--radius-md);
  background: var(--bg-cream);
  border: 1px solid var(--border-bronze);
}

.fs-floor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.fs-floor-head strong {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.84rem;
  color: var(--navy);
}

.fs-floor-verdict,
.fs-floor-hint {
  margin: 0;
  font-size: 0.84rem;
  color: var(--ink);
  line-height: 1.55;
}

.fs-floor-verdict.is-warn {
  color: #8f3b31;
}

/* Selected Direction Remedy Card */
.fs-remedy-card {
  display: flex;
  flex-direction: column;
  background: var(--bg-cream);
  border: 1px solid var(--border-strong);
  border-left: 4px solid var(--bronze);
  border-radius: var(--radius-md);
  padding: 20px 22px;
}

/* Overall Executive Verdict Card (directly beneath Direction Assessment) */
.fs-verdict-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 22px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-bronze);
  border-top: 3px solid var(--bronze);
  box-shadow: var(--shadow-sm);
}

.fs-verdict-card.is-recommended-strong {
  border-top-color: #1f7a4a;
}

.fs-verdict-card.is-recommended {
  border-top-color: #2c7a6b;
}

.fs-verdict-card.is-conditional {
  border-top-color: var(--bronze);
}

.fs-verdict-card.is-caution {
  border-top-color: #b54c3f;
}

.fs-verdict-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.fs-verdict-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.fs-verdict-title-row h3 {
  font-size: 1.16rem;
  color: var(--navy);
  margin: 0;
}

.fs-verdict-pill {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.03em;
  background: rgba(184, 142, 92, 0.16);
  color: var(--taupe);
}

.fs-verdict-card.is-recommended-strong .fs-verdict-pill {
  background: rgba(31, 122, 74, 0.15);
  color: #166534;
}

.fs-verdict-card.is-recommended .fs-verdict-pill {
  background: rgba(44, 122, 107, 0.15);
  color: #1c5f53;
}

.fs-verdict-card.is-caution .fs-verdict-pill {
  background: rgba(181, 76, 63, 0.14);
  color: #9f3e34;
}

.fs-verdict-score {
  display: inline-flex;
  align-items: baseline;
  gap: 2px;
  padding: 8px 13px;
  border-radius: var(--radius-sm);
  background: var(--band-dark);
  color: var(--ink-on-dark);
  flex-shrink: 0;
}

.fs-verdict-score strong {
  font-size: 1.38rem;
  font-weight: 800;
  color: var(--bronze-bright);
  line-height: 1;
}

.fs-verdict-score span {
  font-size: 0.72rem;
  color: var(--ink-on-dark-muted);
}

.fs-verdict-checks {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.fs-vcheck-chip {
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

.fs-vcheck-chip small {
  display: block;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ink-subtle);
  margin-bottom: 2px;
}

.fs-vcheck-chip strong {
  display: block;
  font-size: 0.8rem;
  color: var(--navy);
  line-height: 1.3;
}

.fs-vcheck-chip.is-ok {
  border-color: rgba(31, 122, 74, 0.28);
}

.fs-vcheck-chip.is-warn {
  border-color: var(--border-bronze);
}

.fs-vcheck-chip.is-bad {
  border-color: rgba(181, 76, 63, 0.34);
}

.fs-verdict-summary {
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.62;
  color: var(--ink);
}

.fs-remedy-card.is-great,
.fs-remedy-card.is-good {
  border-left-color: #248455;
}

.fs-remedy-card.is-remedy,
.fs-remedy-card.is-remedy-strong {
  border-left-color: #b54c3f;
}

.fs-remedy-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.fs-remedy-head h3 {
  font-size: 1.32rem;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.fs-remedy-tag {
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--bg-surface);
  color: var(--taupe);
  border: 1px solid var(--border);
}

.fs-stars {
  display: inline-flex;
  gap: 3px;
  color: var(--bronze);
}

.fs-remedy-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 0.84rem;
  color: var(--ink-muted);
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.fs-remedy-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.fs-remedy-list li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 0.88rem;
  color: var(--ink);
  line-height: 1.6;
}

.fs-remedy-list svg {
  color: var(--bronze);
  flex-shrink: 0;
  margin-top: 4px;
}

/* Zoning + Materiality Split */
.fs-section-split {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-bottom: 28px;
}

.fs-panel {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 24px 22px;
  box-shadow: var(--shadow-sm);
  min-width: 0;
}

.fs-panel-title {
  font-size: 1.5rem;
  margin-bottom: 16px;
}

.fs-zoning-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.fs-zone-box {
  padding: 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

.fs-zone-num {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 800;
  color: var(--bronze);
  margin-bottom: 4px;
}

.fs-zone-box h4 {
  font-family: var(--font-sans);
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--navy);
  margin-bottom: 4px;
}

.fs-zone-dir {
  display: block;
  font-size: 0.88rem;
  font-weight: 800;
  color: var(--taupe);
  margin-bottom: 6px;
}

.fs-zone-box p {
  margin: 0;
  font-size: 0.78rem;
  color: var(--ink-muted);
  line-height: 1.55;
}

.fs-bridge-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: rgba(184, 142, 92, 0.14);
  border: 1px solid var(--border-bronze);
  font-size: 0.82rem;
  color: var(--navy);
  margin: 0 0 14px;
}

.fs-bridge-note svg {
  color: var(--bronze);
  flex-shrink: 0;
  margin-top: 2px;
}

.fs-swatch-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.fs-swatch-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-cream);
}

.fs-swatch-color {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.14);
  flex-shrink: 0;
}

.fs-swatch-meta {
  min-width: 0;
}

.fs-swatch-meta strong {
  display: block;
  font-size: 0.8rem;
  color: var(--navy);
  line-height: 1.25;
}

.fs-swatch-meta small {
  font-size: 0.7rem;
  color: var(--ink-subtle);
  font-family: ui-monospace, monospace;
}

.fs-mat-box {
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
  margin-bottom: 10px;
}

.fs-mat-box:last-child {
  margin-bottom: 0;
}

.fs-mat-box strong {
  display: block;
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--taupe);
  margin-bottom: 4px;
}

.fs-mat-box p {
  margin: 0;
  font-size: 0.84rem;
  color: var(--ink-muted);
  line-height: 1.55;
}

.fs-mat-box--avoid {
  border-style: dashed;
}

/* Build Year Card */
.fs-year-card {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 24px 24px;
  margin-bottom: 28px;
  box-shadow: var(--shadow-sm);
}

.fs-year-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.fs-year-picks {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
  font-size: 0.8rem;
  color: var(--ink-muted);
}

.fs-year-pill {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-cream);
  color: var(--navy);
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.fs-year-pill.is-active,
.fs-year-pill:hover {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
  border-color: var(--btn-primary-bg);
}

.fs-year-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.fs-year-grid.is-couple {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.fs-year-person {
  padding: 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
}

.fs-year-person__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
  font-size: 0.88rem;
  color: var(--navy);
}

.fs-trifecta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.fs-tri-item {
  padding: 10px;
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  border: 1px solid var(--border);
}

.fs-tri-item.is-ok {
  border-top: 2.5px solid #248455;
}

.fs-tri-item.is-bad {
  border-top: 2.5px solid #b54c3f;
}

.fs-tri-item span {
  display: block;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-subtle);
  margin-bottom: 4px;
}

.fs-tri-item strong {
  display: block;
  font-size: 0.79rem;
  line-height: 1.38;
  color: var(--navy);
}

.fs-year-advice {
  margin: 14px 0 0;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: rgba(184, 142, 92, 0.12);
  border: 1px solid var(--border-bronze);
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 0.86rem;
  color: var(--navy);
  line-height: 1.55;
}

.fs-year-advice svg {
  color: var(--bronze);
  flex-shrink: 0;
  margin-top: 3px;
}

/* Monthly Evaluation Sub-Panel inside Timing Card */
.fs-month-panel {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.fs-month-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.fs-month-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--navy);
  font-size: 0.9rem;
}

.fs-month-title svg {
  color: var(--bronze);
  flex-shrink: 0;
}

.fs-month-picks {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 0.78rem;
  color: var(--ink-muted);
}

.fs-month-mini-select {
  flex-shrink: 0;
}

.fs-month-result {
  padding: 13px 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-cream);
  border: 1px solid var(--border);
  border-left: 3px solid var(--bronze);
}

.fs-month-result.is-great,
.fs-month-result.is-good {
  border-left-color: #1f7a4a;
}

.fs-month-result.is-caution {
  border-left-color: #b54c3f;
}

.fs-month-result__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.fs-month-result__top strong {
  font-size: 0.9rem;
  color: var(--navy);
}

.fs-month-tip,
.fs-month-hint {
  margin: 0;
  font-size: 0.83rem;
  line-height: 1.58;
  color: var(--ink-muted);
}

/* CTA & Related */
.fs-cta-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  padding: 30px 28px;
  border-radius: var(--radius-md);
  background: radial-gradient(circle at 86% 20%, rgba(184, 142, 92, 0.22) 0%, transparent 50%),
    linear-gradient(115deg, var(--band-deep) 0%, var(--band-dark) 100%);
  border: 1px solid var(--border-bronze);
  color: var(--ink-on-dark);
  margin-bottom: 38px;
}

.fs-cta-text {
  max-width: 660px;
}

.fs-cta-text h2 {
  color: var(--ink-on-dark);
  font-size: clamp(1.5rem, 2.8vw, 2.1rem);
  margin-bottom: 8px;
}

.fs-cta-text p {
  margin: 0;
  color: var(--ink-on-dark-muted);
  font-size: 0.92rem;
}

.fs-zalo-quick {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 16px;
}

.fs-zalo-quick input {
  flex: 1 1 240px;
  height: 44px;
  padding: 0 14px;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(212, 176, 130, 0.42);
  background: rgba(255, 255, 255, 0.96);
  color: var(--navy);
  font-family: inherit;
  font-size: 0.88rem;
}

.fs-zalo-quick-ok {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding: 10px 14px;
  border-radius: 8px;
  background: rgba(31, 122, 74, 0.25);
  border: 1px solid rgba(52, 211, 153, 0.45);
  color: #ecfdf5;
  font-size: 0.86rem;
}

.fs-cta-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex-shrink: 0;
}

.fs-zalo-btn {
  background: #0068ff;
  color: #fff;
  border-color: #0068ff;
}

.fs-zalo-btn:hover {
  background: #0057d9;
}

.fs-related-block {
  margin-bottom: 38px;
}

/* FAQ Accordion */
.fs-faq-block {
  margin-top: 8px;
}

.fs-faq-list {
  display: grid;
  gap: 10px;
}

.fs-faq-item {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 15px 18px;
}

.fs-faq-item summary {
  font-weight: 700;
  font-size: 0.94rem;
  color: var(--navy);
  cursor: pointer;
  list-style: none;
}

.fs-faq-item summary::-webkit-details-marker {
  display: none;
}

.fs-faq-item p {
  margin: 10px 0 0;
  font-size: 0.88rem;
  color: var(--ink-muted);
  line-height: 1.65;
}

/* Smooth Progressive Expand Transition */
.fs-expand-enter-active,
.fs-expand-leave-active {
  transition: opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1), transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.fs-expand-enter-from,
.fs-expand-leave-to {
  opacity: 0;
  transform: translate3d(0, 14px, 0);
}

@media (max-width: 1024px) {
  .fs-persons-grid.is-couple,
  .fs-role-grid,
  .fs-prop-row,
  .fs-apt-selector-grid,
  .fs-main-grid,
  .fs-checklist-grid,
  .fs-section-split,
  .fs-year-grid.is-couple {
    grid-template-columns: 1fr;
  }
  .fs-dirs-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .fs-page .page-banner,
  .fs-page :deep(.page-banner.has-banner-bg) {
    padding: calc(var(--header-h) + 16px) 0 20px;
  }
  .fs-page .page-banner .breadcrumb {
    margin-bottom: 8px;
    font-size: 0.72rem;
  }
  .fs-page .page-banner .eyebrow {
    margin-bottom: 6px;
    font-size: 0.66rem;
  }
  .fs-page .page-banner h1 {
    font-size: 1.52rem;
    line-height: 1.22;
    margin-bottom: 8px;
  }
  .fs-page .page-banner p {
    font-size: 0.84rem;
    line-height: 1.48;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .fs-page > .section {
    padding-top: 22px;
  }
  .fs-banner-silo {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 7px;
    margin-top: 14px;
  }
  .fs-silo-link {
    flex-direction: column;
    justify-content: center;
    text-align: center;
    gap: 4px;
    padding: 9px 6px;
    border-radius: 10px;
    font-size: 0.72rem;
    line-height: 1.25;
    letter-spacing: 0.01em;
  }
  .fs-silo-lbl-desktop {
    display: none;
  }
  .fs-silo-lbl-mobile {
    display: block;
  }
}

@media (max-width: 680px) {
  .fs-wizard-card,
  .fs-direction-section,
  .fs-checklist-card,
  .fs-panel,
  .fs-year-card,
  .fs-remedy-card,
  .fs-cta-band {
    padding: 18px 16px;
  }
  .fs-audience-grid,
  .fs-profiles-row.is-couple,
  .fs-dirs-grid,
  .fs-zoning-grid,
  .fs-swatch-grid,
  .fs-trifecta,
  .fs-verdict-checks,
  .fs-prop-tabs {
    grid-template-columns: 1fr;
  }
  .fs-bad-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .fs-couple-banner {
    flex-direction: column;
    align-items: flex-start;
  }
  .fs-submit-btn {
    width: 100%;
  }
  .dob-triple {
    grid-template-columns: minmax(0, 0.88fr) minmax(0, 0.88fr) minmax(0, 1.14fr);
  }
  .dob-triple :deep(.arch-select__trigger),
  .plan-pair :deep(.arch-select__trigger) {
    padding: 0 9px 0 10px;
    font-size: 0.84rem;
    gap: 4px;
  }
}
</style>
