#!/usr/bin/env bun

import { stdin, stdout } from "process";
import * as readline from "readline";

type TextAlign = "left" | "center" | "right";

interface Panel {
  type: "stack" | "text" | "code";
  direction?: "horizontal" | "vertical"; // for stack type
  border?: boolean;
  align?: TextAlign;
  children?: Panel[]; // for stack type
  content?: string[]; // for text/code type
  editable?: boolean; // for code type
  scrollOffset?: number; // internal state for scrolling
}

interface Slide {
  title: string;
  layout: Panel;
}

const slides: Slide[] = [
  {
    title: "Data-Oriented Programming",
    layout: {
      type: "text",
      align: "center",
      content: [
        "Not Object-Oriented Programming",
        "",
        "A different approach to software design",
        "",
        "Press → or SPACE to continue",
        "Press ← to go back",
        "Press Q to quit",
      ],
    },
  },
  {
    title: "What is DOP?",
    layout: {
      type: "text",
      align: "center",
      content: [
        "• Separate data from behavior",
        "• Immutable data structures",
        "• Pure functions that transform data",
        "• Composition over inheritance",
        "",
        "Focus on WHAT the data is,",
        "not HOW objects behave",
      ],
    },
  },
  {
    title: "OOP Problems",
    layout: {
      type: "text",
      align: "center",
      content: [
        "✗ Tight coupling of data and behavior",
        "✗ Hidden state and mutations",
        "✗ Complex inheritance hierarchies",
        "✗ Difficult to test and reason about",
        "",
        "\"I just wanted a banana,",
        "but got a gorilla holding the banana",
        "and the entire jungle.\"",
        "                    - Joe Armstrong",
      ],
    },
  },
  {
    title: "DOP Benefits",
    layout: {
      type: "text",
      align: "center",
      content: [
        "✓ Clear data flow",
        "✓ Easier testing (pure functions)",
        "✓ Better composability",
        "✓ Simpler mental model",
        "✓ Easier to parallelize",
        "",
        "Data is just data.",
        "Functions transform data.",
      ],
    },
  },
  {
    title: "Comparison",
    layout: {
      type: "stack",
      direction: "horizontal",
      children: [
        {
          type: "code",
          border: true,
          content: [
            "// OOP Style",
            "",
            "class User {",
            "  private name: string;",
            "  private email: string;",
            "  ",
            "  constructor(name: string, email: string) {",
            "    this.name = name;",
            "    this.email = email;",
            "  }",
            "  ",
            "  setName(name: string) {",
            "    this.name = name;",
            "  }",
            "  ",
            "  validateEmail(): boolean {",
            "    // complex logic hidden inside",
            "    return this.email.includes('@');",
            "  }",
            "  ",
            "  getFullInfo(): string {",
            "    return `${this.name} <${this.email}>`;",
            "  }",
            "}",
            "",
            "// Usage",
            "const user = new User('Alice', 'alice@example.com');",
            "user.setName('Alice Smith');",
            "console.log(user.getFullInfo());",
          ],
        },
        {
          type: "code",
          border: true,
          content: [
            "// DOP Style",
            "",
            "interface User {",
            "  name: string;",
            "  email: string;",
            "}",
            "",
            "const createUser = (name: string, email: string): User => ({",
            "  name,",
            "  email,",
            "});",
            "",
            "const updateName = (user: User, name: string): User => ({",
            "  ...user,",
            "  name,",
            "});",
            "",
            "const isValidEmail = (email: string): boolean => {",
            "  return email.includes('@');",
            "};",
            "",
            "const getFullInfo = (user: User): string => {",
            "  return `${user.name} <${user.email}>`;",
            "};",
            "",
            "// Usage",
            "let user = createUser('Alice', 'alice@example.com');",
            "user = updateName(user, 'Alice Smith');",
            "console.log(getFullInfo(user));",
          ],
        },
      ],
    },
  },
  {
    title: "Layout Demo",
    layout: {
      type: "stack",
      direction: "vertical",
      children: [
        {
          type: "stack",
          direction: "horizontal",
          children: [
            {
              type: "text",
              border: true,
              align: "left",
              content: ["Left aligned", "text in a", "bordered panel"],
            },
            {
              type: "text",
              border: true,
              align: "center",
              content: ["Center aligned", "text in a", "bordered panel"],
            },
            {
              type: "text",
              border: true,
              align: "right",
              content: ["Right aligned", "text in a", "bordered panel"],
            },
          ],
        },
        {
          type: "text",
          border: true,
          align: "center",
          content: [
            "This is a full-width panel below",
            "demonstrating vertical stacking",
          ],
        },
      ],
    },
  },
  {
    title: "Thank You!",
    layout: {
      type: "text",
      align: "center",
      content: [
        "Questions?",
        "",
        "Remember:",
        "• Keep data simple",
        "• Keep functions pure",
        "• Compose solutions from small parts",
        "",
        "",
        "Press Q to quit",
      ],
    },
  },
];

class Presenter {
  private currentSlide = 0;
  private readonly totalSlides = slides.length;
  private focusedCodePanel: Panel | null = null;
  private allCodePanels: Panel[] = [];
  private focusedPanelIndex = -1;

  constructor() {
    this.setupInput();
    this.render();
  }

  private setupInput() {
    readline.emitKeypressEvents(stdin);
    if (stdin.isTTY) {
      stdin.setRawMode(true);
    }

    stdin.on("keypress", (str, key) => {
      if (key.name === "q" || (key.ctrl && key.name === "c")) {
        this.quit();
      } else if (this.focusedCodePanel) {
        this.handleCodePanelInput(str, key);
      } else {
        this.handleSlideNavigation(str, key);
      }
    });
  }

  private handleSlideNavigation(str: string, key: any) {
    if (key.name === "space") {
      this.next();
    } else if (key.name === "backspace") {
      this.previous();
    } else if (key.name === "right" || str === "l") {
      this.focusNextPanel();
    } else if (key.name === "left" || str === "h") {
      this.focusPreviousPanel();
    } else if (key.name === "down" || str === "j") {
      this.focusNextPanel();
    } else if (key.name === "up" || str === "k") {
      this.focusPreviousPanel();
    } else if (key.name === "return") {
      this.enterFocusedPanel();
    }
  }

  private handleCodePanelInput(str: string, key: any) {
    if (!this.focusedCodePanel) return;

    if (key.name === "escape") {
      this.focusedCodePanel = null;
      this.render();
    } else if (key.name === "up" || str === "k") {
      const offset = this.focusedCodePanel.scrollOffset || 0;
      if (offset > 0) {
        this.focusedCodePanel.scrollOffset = offset - 1;
        this.render();
      }
    } else if (key.name === "down" || str === "j") {
      const offset = this.focusedCodePanel.scrollOffset || 0;
      this.focusedCodePanel.scrollOffset = offset + 1;
      this.render();
    }
  }

  private collectCodePanels(panel: Panel): void {
    if (panel.type === "code") {
      this.allCodePanels.push(panel);
    }
    if (panel.type === "stack" && panel.children) {
      for (const child of panel.children) {
        this.collectCodePanels(child);
      }
    }
  }

  private updateCodePanels() {
    this.allCodePanels = [];
    const slide = slides[this.currentSlide];
    this.collectCodePanels(slide.layout);
  }

  private focusNextPanel() {
    this.updateCodePanels();
    if (this.allCodePanels.length === 0) return;

    this.focusedPanelIndex = (this.focusedPanelIndex + 1) % this.allCodePanels.length;
    this.render();
  }

  private focusPreviousPanel() {
    this.updateCodePanels();
    if (this.allCodePanels.length === 0) return;

    this.focusedPanelIndex = (this.focusedPanelIndex - 1 + this.allCodePanels.length) % this.allCodePanels.length;
    this.render();
  }

  private enterFocusedPanel() {
    this.updateCodePanels();
    if (this.focusedPanelIndex >= 0 && this.focusedPanelIndex < this.allCodePanels.length) {
      this.focusedCodePanel = this.allCodePanels[this.focusedPanelIndex];
      this.render();
    }
  }

  private findFirstCodePanel(panel: Panel): Panel | null {
    if (panel.type === "code") {
      return panel;
    }
    if (panel.type === "stack" && panel.children) {
      for (const child of panel.children) {
        const found = this.findFirstCodePanel(child);
        if (found) return found;
      }
    }
    return null;
  }

  private clear() {
    stdout.write("\x1b[2J\x1b[H");
  }

  private renderPanel(
    panel: Panel,
    width: number,
    height: number
  ): string[] {
    if (panel.type === "text") {
      return this.renderTextPanel(panel, width, height);
    } else if (panel.type === "code") {
      return this.renderCodePanel(panel, width, height);
    } else {
      return this.renderStackPanel(panel, width, height);
    }
  }

  private renderTextPanel(
    panel: Panel,
    width: number,
    height: number
  ): string[] {
    const content = panel.content || [];
    const align = panel.align || "left";
    const border = panel.border || false;

    const lines: string[] = [];
    const availableWidth = border ? width - 4 : width - 2; // Add padding
    const availableHeight = border ? height - 4 : height - 2; // Add padding

    // Vertical centering
    const topPadding = Math.floor((availableHeight - content.length) / 2);

    for (let i = 0; i < topPadding; i++) {
      lines.push(" ".repeat(availableWidth));
    }

    for (const line of content) {
      let paddedLine: string;
      if (align === "center") {
        const padding = Math.floor((availableWidth - line.length) / 2);
        paddedLine =
          " ".repeat(padding) +
          line +
          " ".repeat(availableWidth - padding - line.length);
      } else if (align === "right") {
        const padding = availableWidth - line.length;
        paddedLine = " ".repeat(padding) + line;
      } else {
        paddedLine = line + " ".repeat(availableWidth - line.length);
      }
      lines.push(paddedLine);
    }

    const bottomPadding = availableHeight - topPadding - content.length;
    for (let i = 0; i < bottomPadding; i++) {
      lines.push(" ".repeat(availableWidth));
    }

    if (border) {
      return this.addBorderWithPadding(lines, width);
    }

    // Add padding without border
    return lines.map((line) => " " + line + " ");
  }

  private renderCodePanel(
    panel: Panel,
    width: number,
    height: number
  ): string[] {
    const content = panel.content || [];
    const border = panel.border || false;
    const isInEditMode = this.focusedCodePanel === panel;
    this.updateCodePanels();
    const isSelected = !isInEditMode && this.focusedPanelIndex >= 0 && 
                       this.allCodePanels[this.focusedPanelIndex] === panel;
    const scrollOffset = panel.scrollOffset || 0;

    const lines: string[] = [];
    const availableWidth = border ? width - 4 : width - 2; // Add padding
    const availableHeight = border ? height - 4 : height - 2; // Add padding

    // Calculate visible lines
    const startLine = Math.max(0, Math.min(scrollOffset, content.length - availableHeight));
    const endLine = Math.min(content.length, startLine + availableHeight);
    const visibleContent = content.slice(startLine, endLine);

    // Render visible lines
    for (const line of visibleContent) {
      const truncated = line.slice(0, availableWidth);
      const paddedLine = truncated + " ".repeat(availableWidth - truncated.length);
      lines.push(paddedLine);
    }

    // Fill remaining space
    const remaining = availableHeight - visibleContent.length;
    for (let i = 0; i < remaining; i++) {
      lines.push(" ".repeat(availableWidth));
    }

    if (border) {
      return this.addBorderWithPadding(lines, width, isInEditMode, isSelected);
    }

    // Add padding without border
    return lines.map((line) => " " + line + " ");
  }

  private renderStackPanel(
    panel: Panel,
    width: number,
    height: number
  ): string[] {
    const children = panel.children || [];
    const direction = panel.direction || "vertical";

    if (direction === "horizontal") {
      return this.renderHorizontalStack(children, width, height);
    } else {
      return this.renderVerticalStack(children, width, height);
    }
  }

  private renderHorizontalStack(
    children: Panel[],
    width: number,
    height: number
  ): string[] {
    if (children.length === 0) return [];

    const childWidth = Math.floor(width / children.length);
    const childPanels = children.map((child) =>
      this.renderPanel(child, childWidth, height)
    );

    const lines: string[] = [];
    for (let i = 0; i < height; i++) {
      let line = "";
      for (const panel of childPanels) {
        line += panel[i] || " ".repeat(childWidth);
      }
      lines.push(line);
    }

    return lines;
  }

  private renderVerticalStack(
    children: Panel[],
    width: number,
    height: number
  ): string[] {
    if (children.length === 0) return [];

    const childHeight = Math.floor(height / children.length);
    const lines: string[] = [];

    for (const child of children) {
      const childLines = this.renderPanel(child, width, childHeight);
      lines.push(...childLines);
    }

    return lines;
  }

  private addBorderWithPadding(
    lines: string[],
    width: number,
    inEditMode: boolean = false,
    selected: boolean = false
  ): string[] {
    let borderChar: string;
    let topLeftChar: string;
    let topRightChar: string;
    let bottomLeftChar: string;
    let bottomRightChar: string;
    let sideChar: string;

    if (inEditMode) {
      borderChar = "═";
      topLeftChar = "╔";
      topRightChar = "╗";
      bottomLeftChar = "╚";
      bottomRightChar = "╝";
      sideChar = "║";
    } else if (selected) {
      borderChar = "━";
      topLeftChar = "┏";
      topRightChar = "┓";
      bottomLeftChar = "┗";
      bottomRightChar = "┛";
      sideChar = "┃";
    } else {
      borderChar = "─";
      topLeftChar = "┌";
      topRightChar = "┐";
      bottomLeftChar = "└";
      bottomRightChar = "┘";
      sideChar = "│";
    }

    const topBorder = topLeftChar + borderChar.repeat(width - 2) + topRightChar;
    const bottomBorder = bottomLeftChar + borderChar.repeat(width - 2) + bottomRightChar;
    const emptyLine = sideChar + " ".repeat(width - 2) + sideChar;
    const borderedLines = [topBorder];

    // Top padding
    borderedLines.push(emptyLine);

    // Content with side padding - highlight if selected or in edit mode
    for (const line of lines) {
      if (selected) {
        // Add inverse video/highlight for selected content
        borderedLines.push(sideChar + " \x1b[7m" + line + "\x1b[0m " + sideChar);
      } else {
        borderedLines.push(sideChar + " " + line + " " + sideChar);
      }
    }

    // Bottom padding
    borderedLines.push(emptyLine);
    borderedLines.push(bottomBorder);

    return borderedLines;
  }

  private render() {
    this.clear();
    const slide = slides[this.currentSlide];
    const width = stdout.columns || 80;
    const height = stdout.rows || 24;

    // Draw outer border
    const topBorder = "┌" + "─".repeat(width - 2) + "┐";
    const bottomBorder = "└" + "─".repeat(width - 2) + "┘";

    stdout.write(topBorder + "\n");

    // Title (centered, bold)
    const titlePadding = Math.floor((width - 2 - slide.title.length) / 2);
    const titleLine =
      "│" +
      " ".repeat(titlePadding) +
      "\x1b[1m" +
      slide.title +
      "\x1b[0m" +
      " ".repeat(width - 2 - titlePadding - slide.title.length) +
      "│";
    stdout.write(titleLine + "\n");

    // Separator
    stdout.write("│" + "─".repeat(width - 2) + "│\n");

    // Content area
    const contentHeight = height - 6; // Account for borders, title, separator, progress
    const contentWidth = width - 2;

    const contentLines = this.renderPanel(
      slide.layout,
      contentWidth,
      contentHeight
    );

    for (const line of contentLines) {
      // Strip ANSI codes to calculate actual visual length
      const visualLine = line.replace(/\x1b\[[0-9;]*m/g, "");
      const paddingNeeded = contentWidth - visualLine.length;
      const paddedLine = line + " ".repeat(Math.max(0, paddingNeeded));
      stdout.write("│" + paddedLine + "│\n");
    }

    // Progress indicator
    const progress = `Slide ${this.currentSlide + 1}/${this.totalSlides}`;
    let hint: string;
    if (this.focusedCodePanel) {
      hint = "ESC: exit | ↑↓/jk: scroll";
    } else {
      this.updateCodePanels();
      if (this.allCodePanels.length > 0) {
        hint = "SPACE: next | BKSP: prev | ←→↑↓/hjkl: select | ENTER: edit";
      } else {
        hint = "SPACE: next slide | BACKSPACE: prev slide";
      }
    }
    const status = `${progress} | ${hint}`;
    const progressPadding = width - 2 - status.length - 2;
    const progressLine = "│ " + status + " ".repeat(Math.max(0, progressPadding)) + "│";
    stdout.write(progressLine + "\n");

    stdout.write(bottomBorder + "\n");
  }

  private next() {
    if (this.currentSlide < this.totalSlides - 1) {
      this.currentSlide++;
      this.focusedPanelIndex = -1;
      this.focusedCodePanel = null;
      this.render();
    }
  }

  private previous() {
    if (this.currentSlide > 0) {
      this.currentSlide--;
      this.focusedPanelIndex = -1;
      this.focusedCodePanel = null;
      this.render();
    }
  }

  private quit() {
    this.clear();
    if (stdin.isTTY) {
      stdin.setRawMode(false);
    }
    process.exit(0);
  }
}

// Start the presentation
new Presenter();
