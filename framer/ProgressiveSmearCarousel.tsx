import * as React from "react"
import { useRef, useMemo, useEffect, useCallback } from "react"
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion"
import { addPropertyControls, ControlType } from "framer"

/**
 * 🏆 ULTRA-PREMIUM 3D CAROUSEL — با تایتل و سابتایتل
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 1440
 * @framerIntrinsicHeight 600
 * @framerDisableUnlink
 */

const DEFAULT_COLORS = [
    "linear-gradient(135deg, #1E3A8A, #3B82F6)",
    "linear-gradient(135deg, #064E3B, #10B981)",
    "linear-gradient(135deg, #b91c1c, #ef4444)",
    "linear-gradient(135deg, #c2410c, #f97316)",
    "linear-gradient(135deg, #4C1D95, #8B5CF6)",
    "linear-gradient(135deg, #164e63, #06b6d4)",
]

const MIN_RENDER_COUNT = 18

/** هر آیتم می‌تواند رشته (سازگاری با نسخه قبلی) یا آبجکت {image,title,subtitle} باشد */
function normalizeItem(item: any) {
    if (item == null) return null
    if (typeof item === "string") {
        return { image: item, title: "", subtitle: "" }
    }
    if (typeof item === "object") {
        const raw = item.image ?? item.src ?? ""
        const image = typeof raw === "object" ? (raw.src ?? "") : raw
        return {
            image,
            title: item.title ?? "",
            subtitle: item.subtitle ?? "",
        }
    }
    return null
}

/** تشخیص گرادیان/رنگ در برابر URL تصویر */
function isPaint(value: string) {
    return /^(#|rgb|hsl|var\(|transparent$)|gradient\(/i.test(value.trim())
}

/** آفست حلقه‌ای هر کارت نسبت به مرکز */
function useLocalOffset(smoothScroll: any, index: number, total: number) {
    return useTransform(smoothScroll, (v: number) => {
        let mapped = (((index - v) % total) + total) % total
        if (mapped > total / 2) mapped -= total
        return mapped
    })
}

export default function ProgressiveSmearCarousel(incomingProps: any) {
    // ادغام گروه‌های پراپرتی برای دسترسی مسطح
    const props = {
        ...incomingProps,
        ...(incomingProps.layoutProps || {}),
        ...(incomingProps.stylingProps || {}),
        ...(incomingProps.effectProps || {}),
        ...(incomingProps.blurProps || {}),
        ...(incomingProps.textProps || {}),
    }

    const {
        cards,
        images,
        itemWidth = 500,
        itemHeight = 285,
        sideItemWidth = 320,
        sideItemHeight = 280,
        gap = 64,
        maxRotation = 70,
        perspective = 400,
        borderRadius = 10,
        scrollDamping = 30,
        wheelMode = "both",
        blurSpread = 25,
        blurStrength = 24,
        showText = true,
        textPlacement = "onCard",
        textAlign = "center",
        textPadding = 24,
        textGap = 6,
        textFade = 0.6,
        captionOffset = 32,
        titleFont,
        titleColor = "#FFFFFF",
        subtitleFont,
        subtitleColor = "rgba(255,255,255,0.72)",
        showScrim = true,
        scrimHeight = 55,
        scrimColor = "rgba(0,0,0,0.75)",
        style,
        id,
        className,
    } = props

    const items = useMemo(() => {
        const source =
            cards && cards.length > 0
                ? cards
                : images && images.length > 0
                  ? images
                  : DEFAULT_COLORS
        const pool = source.map(normalizeItem).filter(Boolean)
        if (pool.length === 0) return DEFAULT_COLORS.map(normalizeItem)

        const out: any[] = []
        while (out.length < MIN_RENDER_COUNT) out.push(...pool)
        return out
    }, [cards, images])

    const total = items.length
    const scrollTarget = useRef(0)
    const rawScroll = useMotionValue(0)
    const snapTimeout = useRef<any>(null)
    const mountRef = useRef<HTMLDivElement>(null)

    const smoothScroll = useSpring(rawScroll, {
        stiffness: 180,
        damping: scrollDamping,
        mass: 1,
        restDelta: 0.001,
    })

    const scheduleSnap = useCallback(() => {
        clearTimeout(snapTimeout.current)
        snapTimeout.current = setTimeout(() => {
            scrollTarget.current = Math.round(scrollTarget.current)
            rawScroll.set(scrollTarget.current)
        }, 150)
    }, [rawScroll])

    const step = useCallback(
        (dir: number) => {
            clearTimeout(snapTimeout.current)
            scrollTarget.current = Math.round(scrollTarget.current) + dir
            rawScroll.set(scrollTarget.current)
        },
        [rawScroll]
    )

    // چرخ ماوس / ترک‌پد به صورت listener غیر-passive تا بتوان preventDefault کرد
    useEffect(() => {
        const el = mountRef.current
        if (!el || wheelMode === "off") return

        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey) return // pinch-zoom
            // نرمال‌سازی deltaMode (فایرفاکس مقدار خطی می‌دهد)
            const unit =
                e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1
            const dx = e.deltaX * unit
            const dy = e.deltaY * unit
            const horizontal = Math.abs(dx) > Math.abs(dy)

            if (wheelMode === "horizontal" && !horizontal) return

            const delta = horizontal ? dx : dy * 0.8
            if (delta === 0) return

            e.preventDefault()
            scrollTarget.current += delta * 0.004
            rawScroll.set(scrollTarget.current)
            scheduleSnap()
        }

        el.addEventListener("wheel", onWheel, { passive: false })
        return () => el.removeEventListener("wheel", onWheel)
    }, [wheelMode, rawScroll, scheduleSnap])

    // پاکسازی تایمر هنگام unmount
    useEffect(() => () => clearTimeout(snapTimeout.current), [])

    const handlePan = (_e: any, info: any) => {
        clearTimeout(snapTimeout.current)
        scrollTarget.current += -info.delta.x * 0.005
        rawScroll.set(scrollTarget.current)
    }

    const handlePanEnd = (_e: any, info: any) => {
        // محدود کردن پرتاب به حداکثر ۳ کارت
        const flick = Math.max(-3, Math.min(3, -info.velocity.x * 0.0015))
        scrollTarget.current = Math.round(scrollTarget.current + flick)
        rawScroll.set(scrollTarget.current)
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowRight") {
            e.preventDefault()
            step(1)
        } else if (e.key === "ArrowLeft") {
            e.preventDefault()
            step(-1)
        }
    }

    const captionBelow = showText && textPlacement === "below"

    return (
        <div
            id={id}
            className={className}
            ref={mountRef}
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                perspective: Math.max(perspective, 1),
                overflow: "hidden",
                position: "relative",
                userSelect: "none",
                ...style,
            }}
        >
            {/* لایه تعامل (درگ / کیبورد) */}
            <motion.div
                onPan={handlePan}
                onPanEnd={handlePanEnd}
                onKeyDown={handleKeyDown}
                tabIndex={0}
                role="region"
                aria-label="Carousel"
                whileTap={{ cursor: "grabbing" }}
                style={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 9999,
                    cursor: "grab",
                    outline: "none",
                    touchAction: "pan-y",
                }}
            />

            <div
                style={{
                    position: "relative",
                    width: 0,
                    height: 0,
                    transformStyle: "preserve-3d",
                }}
            >
                {items.map((item: any, i: number) => (
                    <PremiumSmearCard
                        key={`card-${i}`}
                        item={item}
                        index={i}
                        total={total}
                        smoothScroll={smoothScroll}
                        itemWidth={itemWidth}
                        itemHeight={itemHeight}
                        sideItemWidth={sideItemWidth}
                        sideItemHeight={sideItemHeight}
                        gap={gap}
                        maxRotation={maxRotation}
                        borderRadius={borderRadius}
                        showText={showText && textPlacement === "onCard"}
                        textAlign={textAlign}
                        textPadding={textPadding}
                        textGap={textGap}
                        textFade={textFade}
                        titleFont={titleFont}
                        titleColor={titleColor}
                        subtitleFont={subtitleFont}
                        subtitleColor={subtitleColor}
                        showScrim={showScrim}
                        scrimHeight={scrimHeight}
                        scrimColor={scrimColor}
                    />
                ))}
            </div>

            {/* کپشن ثابت زیر کارت مرکزی */}
            {captionBelow && (
                <div
                    style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: "50%",
                        height: 0,
                        marginTop: itemHeight / 2 + captionOffset,
                        pointerEvents: "none",
                        zIndex: 10001,
                    }}
                >
                    {items.map((item: any, i: number) => (
                        <FloatingCaption
                            key={`cap-${i}`}
                            item={item}
                            index={i}
                            total={total}
                            smoothScroll={smoothScroll}
                            textAlign={textAlign}
                            textGap={textGap}
                            textFade={textFade}
                            titleFont={titleFont}
                            titleColor={titleColor}
                            subtitleFont={subtitleFont}
                            subtitleColor={subtitleColor}
                        />
                    ))}
                </div>
            )}

            {/* بلور لبه چپ */}
            <div
                style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${blurSpread}%`,
                    backdropFilter: `blur(${blurStrength}px)`,
                    WebkitBackdropFilter: `blur(${blurStrength}px)`,
                    maskImage:
                        "linear-gradient(to right, black 0%, transparent 100%)",
                    WebkitMaskImage:
                        "linear-gradient(to right, black 0%, transparent 100%)",
                    pointerEvents: "none",
                    zIndex: 10000,
                }}
            />

            {/* بلور لبه راست */}
            <div
                style={{
                    position: "absolute",
                    right: 0,
                    top: 0,
                    bottom: 0,
                    width: `${blurSpread}%`,
                    backdropFilter: `blur(${blurStrength}px)`,
                    WebkitBackdropFilter: `blur(${blurStrength}px)`,
                    maskImage:
                        "linear-gradient(to left, black 0%, transparent 100%)",
                    WebkitMaskImage:
                        "linear-gradient(to left, black 0%, transparent 100%)",
                    pointerEvents: "none",
                    zIndex: 10000,
                }}
            />
        </div>
    )
}

function PremiumSmearCard({
    item,
    index,
    total,
    smoothScroll,
    itemWidth,
    itemHeight,
    sideItemWidth,
    sideItemHeight,
    gap,
    maxRotation,
    borderRadius,
    showText,
    textAlign,
    textPadding,
    textGap,
    textFade,
    titleFont,
    titleColor,
    subtitleFont,
    subtitleColor,
    showScrim,
    scrimHeight,
    scrimColor,
}: any) {
    const localOffset = useLocalOffset(smoothScroll, index, total)
    const absOffset = useTransform(localOffset, Math.abs)

    // تغییر اندازه با transform (بدون layout thrash)
    const scaleX = useTransform(
        absOffset,
        [0, 1],
        [1, sideItemWidth / Math.max(itemWidth, 1)],
        { clamp: true }
    )
    const scaleY = useTransform(
        absOffset,
        [0, 1],
        [1, sideItemHeight / Math.max(itemHeight, 1)],
        { clamp: true }
    )

    // خنثی‌سازی اسکیل روی متن تا تایپوگرافی کشیده نشود
    const invScaleX = useTransform(scaleX, (v: number) => 1 / v)
    const invScaleY = useTransform(scaleY, (v: number) => 1 / v)

    const x = useTransform(localOffset, (o: number) => {
        const a = Math.abs(o)
        const s = Math.sign(o)
        const centerToNext = itemWidth / 2 + gap + sideItemWidth / 2
        const sideToSide = sideItemWidth + gap

        if (a <= 1) return s * centerToNext * a
        return s * (centerToNext + (a - 1) * sideToSide * 0.85)
    })

    const z = useTransform(absOffset, (a: number) => -a * 200)

    const rotateY = useTransform(localOffset, (o: number) =>
        Math.sign(o) * Math.min(Math.abs(o) * 35, maxRotation)
    )

    const zIndex = useTransform(absOffset, (a: number) => 1000 - Math.round(a * 10))
    const cardOpacity = useTransform(absOffset, [0, 5, 7], [1, 1, 0], {
        clamp: true,
    })
    const visibility = useTransform(absOffset, (a: number) =>
        a > 7.05 ? "hidden" : "visible"
    )
    const textOpacity = useTransform(
        absOffset,
        [0, Math.max(textFade, 0.01)],
        [1, 0],
        { clamp: true }
    )

    const src = item?.image || ""
    const paint = !src || isPaint(src)
    const styleData = paint
        ? { background: src || DEFAULT_COLORS[index % DEFAULT_COLORS.length] }
        : {
              backgroundImage: `url("${src}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
          }

    const hasText = showText && (item?.title || item?.subtitle)
    const originX =
        textAlign === "left" ? "left" : textAlign === "right" ? "right" : "center"

    return (
        <motion.div
            style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: itemWidth,
                height: itemHeight,
                marginLeft: -itemWidth / 2,
                marginTop: -itemHeight / 2,
                x,
                z,
                rotateY,
                scaleX,
                scaleY,
                zIndex,
                visibility,
                pointerEvents: "none",
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
            }}
        >
            <motion.div
                role={paint ? undefined : "img"}
                aria-label={item?.title || undefined}
                style={{
                    position: "absolute",
                    inset: 0,
                    ...styleData,
                    borderRadius,
                    overflow: "hidden",
                    opacity: cardOpacity,
                }}
            >
                {hasText && showScrim && (
                    <motion.div
                        style={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            bottom: 0,
                            height: `${scrimHeight}%`,
                            background: `linear-gradient(to top, ${scrimColor}, transparent)`,
                            opacity: textOpacity,
                        }}
                    />
                )}

                {hasText && (
                    <motion.div
                        style={{
                            position: "absolute",
                            left: textPadding,
                            right: textPadding,
                            bottom: textPadding,
                            textAlign,
                            opacity: textOpacity,
                            scaleX: invScaleX,
                            scaleY: invScaleY,
                            transformOrigin: `${originX} bottom`,
                        }}
                    >
                        <CaptionText
                            item={item}
                            textGap={textGap}
                            titleFont={titleFont}
                            titleColor={titleColor}
                            subtitleFont={subtitleFont}
                            subtitleColor={subtitleColor}
                        />
                    </motion.div>
                )}
            </motion.div>
        </motion.div>
    )
}

function FloatingCaption({
    item,
    index,
    total,
    smoothScroll,
    textAlign,
    textGap,
    textFade,
    titleFont,
    titleColor,
    subtitleFont,
    subtitleColor,
}: any) {
    const localOffset = useLocalOffset(smoothScroll, index, total)
    const absOffset = useTransform(localOffset, Math.abs)
    const fade = Math.max(textFade, 0.01)

    const opacity = useTransform(absOffset, [0, fade], [1, 0], { clamp: true })
    const y = useTransform(absOffset, [0, fade], [0, 12], { clamp: true })
    const visibility = useTransform(absOffset, (a: number) =>
        a > fade ? "hidden" : "visible"
    )

    if (!item?.title && !item?.subtitle) return null

    return (
        <motion.div
            style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                textAlign,
                opacity,
                y,
                visibility,
            }}
        >
            <CaptionText
                item={item}
                textGap={textGap}
                titleFont={titleFont}
                titleColor={titleColor}
                subtitleFont={subtitleFont}
                subtitleColor={subtitleColor}
            />
        </motion.div>
    )
}

function CaptionText({
    item,
    textGap,
    titleFont,
    titleColor,
    subtitleFont,
    subtitleColor,
}: any) {
    return (
        <>
            {item?.title ? (
                <div
                    style={{
                        margin: 0,
                        color: titleColor,
                        ...(titleFont || {}),
                    }}
                >
                    {item.title}
                </div>
            ) : null}
            {item?.subtitle ? (
                <div
                    style={{
                        margin: 0,
                        marginTop: item?.title ? textGap : 0,
                        color: subtitleColor,
                        ...(subtitleFont || {}),
                    }}
                >
                    {item.subtitle}
                </div>
            ) : null}
        </>
    )
}

addPropertyControls(ProgressiveSmearCarousel, {
    cards: {
        title: "Cards",
        type: ControlType.Array,
        control: {
            type: ControlType.Object,
            controls: {
                image: { title: "Image", type: ControlType.Image },
                title: {
                    title: "Title",
                    type: ControlType.String,
                    defaultValue: "عنوان کارت",
                },
                subtitle: {
                    title: "Subtitle",
                    type: ControlType.String,
                    defaultValue: "توضیح کوتاه",
                    displayTextArea: true,
                },
            },
        },
        defaultValue: [
            { title: "عنوان یک", subtitle: "توضیح کوتاه" },
            { title: "عنوان دو", subtitle: "توضیح کوتاه" },
            { title: "عنوان سه", subtitle: "توضیح کوتاه" },
        ],
    },
    layoutProps: {
        type: ControlType.Object,
        title: "Layout",
        controls: {
            itemWidth: {
                title: "Center Width",
                type: ControlType.Number,
                defaultValue: 500,
                min: 150,
                max: 1200,
                displayStepper: true,
            },
            itemHeight: {
                title: "Center Height",
                type: ControlType.Number,
                defaultValue: 285,
                min: 150,
                max: 1200,
                displayStepper: true,
            },
            sideItemWidth: {
                title: "Side Width",
                type: ControlType.Number,
                defaultValue: 320,
                min: 100,
                max: 800,
                displayStepper: true,
            },
            sideItemHeight: {
                title: "Side Height",
                type: ControlType.Number,
                defaultValue: 280,
                min: 100,
                max: 800,
                displayStepper: true,
            },
            gap: {
                title: "Gap",
                type: ControlType.Number,
                defaultValue: 64,
                min: -100,
                max: 500,
            },
        },
    },
    textProps: {
        type: ControlType.Object,
        title: "Text",
        controls: {
            showText: {
                title: "Show",
                type: ControlType.Boolean,
                defaultValue: true,
            },
            textPlacement: {
                title: "Placement",
                type: ControlType.Enum,
                options: ["onCard", "below"],
                optionTitles: ["On Card", "Below Card"],
                defaultValue: "onCard",
                displaySegmentedControl: true,
            },
            textAlign: {
                title: "Align",
                type: ControlType.Enum,
                options: ["left", "center", "right"],
                optionTitles: ["Left", "Center", "Right"],
                defaultValue: "center",
                displaySegmentedControl: true,
            },
            titleFont: {
                title: "Title Font",
                type: ControlType.Font,
                controls: "extended",
                defaultFontType: "sans-serif",
                defaultValue: {
                    fontSize: 24,
                    variant: "Bold",
                    lineHeight: 1.25,
                },
            },
            titleColor: {
                title: "Title Color",
                type: ControlType.Color,
                defaultValue: "#FFFFFF",
            },
            subtitleFont: {
                title: "Sub Font",
                type: ControlType.Font,
                controls: "extended",
                defaultFontType: "sans-serif",
                defaultValue: {
                    fontSize: 14,
                    variant: "Regular",
                    lineHeight: 1.5,
                },
            },
            subtitleColor: {
                title: "Sub Color",
                type: ControlType.Color,
                defaultValue: "rgba(255,255,255,0.72)",
            },
            textGap: {
                title: "Text Gap",
                type: ControlType.Number,
                defaultValue: 6,
                min: 0,
                max: 40,
            },
            textPadding: {
                title: "Padding",
                type: ControlType.Number,
                defaultValue: 24,
                min: 0,
                max: 120,
                hidden: (p: any) => p.textPlacement === "below",
            },
            captionOffset: {
                title: "Offset",
                type: ControlType.Number,
                defaultValue: 32,
                min: -200,
                max: 300,
                hidden: (p: any) => p.textPlacement !== "below",
            },
            textFade: {
                title: "Fade Range",
                type: ControlType.Number,
                defaultValue: 0.6,
                min: 0.05,
                max: 1,
                step: 0.05,
            },
            showScrim: {
                title: "Scrim",
                type: ControlType.Boolean,
                defaultValue: true,
                hidden: (p: any) => p.textPlacement === "below",
            },
            scrimColor: {
                title: "Scrim Color",
                type: ControlType.Color,
                defaultValue: "rgba(0,0,0,0.75)",
                hidden: (p: any) =>
                    p.textPlacement === "below" || !p.showScrim,
            },
            scrimHeight: {
                title: "Scrim Size",
                type: ControlType.Number,
                defaultValue: 55,
                min: 0,
                max: 100,
                unit: "%",
                hidden: (p: any) =>
                    p.textPlacement === "below" || !p.showScrim,
            },
        },
    },
    effectProps: {
        type: ControlType.Object,
        title: "Effects",
        controls: {
            maxRotation: {
                title: "Curve Angle",
                type: ControlType.Number,
                defaultValue: 70,
                min: 0,
                max: 90,
            },
            perspective: {
                title: "3D Spread",
                type: ControlType.Number,
                defaultValue: 400,
                min: 1,
                max: 3000,
            },
            scrollDamping: {
                title: "Damping",
                type: ControlType.Number,
                defaultValue: 30,
                min: 10,
                max: 100,
            },
            wheelMode: {
                title: "Wheel",
                type: ControlType.Enum,
                options: ["both", "horizontal", "off"],
                optionTitles: ["Both Axes", "Horizontal", "Off"],
                defaultValue: "both",
            },
        },
    },
    stylingProps: {
        type: ControlType.Object,
        title: "Styling",
        controls: {
            borderRadius: {
                title: "Radius",
                type: ControlType.Number,
                defaultValue: 10,
                min: 0,
                max: 100,
            },
        },
    },
    blurProps: {
        type: ControlType.Object,
        title: "Edge Blur",
        controls: {
            blurSpread: {
                title: "Spread (%)",
                type: ControlType.Number,
                defaultValue: 25,
                min: 0,
                max: 100,
                displayStepper: true,
            },
            blurStrength: {
                title: "Strength",
                type: ControlType.Number,
                defaultValue: 24,
                min: 0,
                max: 100,
                displayStepper: true,
            },
        },
    },
})
