"""Manim explainer: a Gaussian temperature profile diffuses on an infinite 1D domain.

This is a conceptual bridge to the 2D plate laboratory, NOT a rendering of the
finite insulated 2D plate. To render with Manim Community:

    manim -pqh animations/heat_intro.py GaussianHeatStory

Outputs are generated assets and should be reviewed before publishing.
"""

from __future__ import annotations

import math

from manim import (
    Axes,
    BLUE_C,
    Create,
    DecimalNumber,
    DOWN,
    FadeIn,
    FadeOut,
    GOLD_C,
    LaggedStart,
    LEFT,
    MathTex,
    ORIGIN,
    RIGHT,
    Scene,
    Text,
    UP,
    ValueTracker,
    VGroup,
    Write,
    always_redraw,
    linear,
)


class GaussianHeatStory(Scene):
    """Animated exact 1D Gaussian solution, using dimensionless x and t."""

    def construct(self) -> None:
        ambient = 0.15
        amplitude = 3.5
        sigma = 0.42
        diffusivity = 0.26
        time = ValueTracker(0.0)

        title = Text("How does a hot spot spread?", font_size=34, color=GOLD_C)
        title.to_edge(UP, buff=0.4)
        axes = Axes(
            x_range=[-4, 4, 1],
            y_range=[0, 4.2, 1],
            x_length=10,
            y_length=4.0,
            axis_config={"color": BLUE_C, "include_numbers": False},
        ).shift(DOWN * 0.15)
        x_label = axes.get_x_axis_label(MathTex("x"), edge=RIGHT, direction=RIGHT)
        y_label = axes.get_y_axis_label(MathTex("T"), edge=UP, direction=UP)

        def solution(x: float, t: float) -> float:
            variance = sigma * sigma + 2 * diffusivity * t
            return ambient + amplitude * sigma / math.sqrt(variance) * math.exp(-x * x / (2 * variance))

        initial_curve = axes.plot(lambda x: solution(x, 0.0), x_range=[-4, 4], color=GOLD_C, stroke_width=5)
        clock_label = MathTex("t=").to_corner(UP + RIGHT).shift(DOWN * 0.75 + LEFT * 1.05)
        clock = always_redraw(lambda: DecimalNumber(time.get_value(), num_decimal_places=1, color=GOLD_C).next_to(clock_label, RIGHT))

        self.play(Write(title), Create(axes), FadeIn(x_label, y_label))
        self.play(Create(initial_curve), FadeIn(clock_label, clock))
        self.wait(0.6)
        evolving_curve = always_redraw(
            lambda: axes.plot(
                lambda x: solution(x, time.get_value()),
                x_range=[-4, 4],
                color=GOLD_C,
                stroke_width=5,
            )
        )
        self.remove(initial_curve)
        self.add(evolving_curve)
        self.play(time.animate.set_value(5.0), run_time=5.5, rate_func=linear)
        self.wait(0.4)

        explanation = VGroup(
            Text("The peak falls as the profile spreads.", font_size=25),
            Text("Temperature gradients become smaller.", font_size=25),
        ).arrange(DOWN, buff=0.15).to_edge(DOWN, buff=0.45)
        self.play(LaggedStart(*[Write(line) for line in explanation], lag_ratio=0.4))
        self.wait(1.3)
        self.play(FadeOut(explanation), FadeOut(axes), FadeOut(evolving_curve), FadeOut(clock), FadeOut(clock_label), FadeOut(x_label), FadeOut(y_label), FadeOut(title))

        equation = MathTex(
            r"\frac{\partial T}{\partial t}",
            "=",
            r"\alpha",
            r"\frac{\partial^2 T}{\partial x^2}",
            font_size=60,
        )
        equation[0].set_color(BLUE_C)
        equation[2].set_color(GOLD_C)
        equation.move_to(ORIGIN)
        caption = Text("A 1D form of the heat equation", font_size=24).next_to(equation, DOWN, buff=0.65)
        self.play(Write(equation), FadeIn(caption))
        self.wait(2)
