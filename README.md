# FormatLab

FormatLab is a text formatting platform with three specialized modes — **Creative**, **Dev**, and **Academic** — built as an Angular 17 frontend and Django 5 REST API backend. Users must register or log in before accessing any formatting tools.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 17 (standalone components) |
| Backend | Django 5.2 + Django REST Framework |
| Auth | JWT (djangorestframework-simplejwt) |
| Database | SQLite (default) or PostgreSQL via env vars |
| Export | TXT, PDF (reportlab), DOCX (python-docx) |

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+
- Git

## Quick Start

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # macOS/Linux
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver      # http://localhost:8000
```

### 2. Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm start                       # http://localhost:4200
```
Cursor Master Prompt: FormatLab "Writer's Toolkit" Transformation
System Overview & Tech Stack
Transform the current single-purpose platform into an all-in-one Writer's Dashboard matching the modular grid layout from image_86a122.jpg.

Backend: Django REST Framework (DRF) with a clean database structure.

Frontend: Angular component-driven architecture with clean, semantic CSS layouts (Flexbox/Grid).

Design Tokens: Soft light/blue-gray palette as seen in image_86a122.jpg, supporting full theme switching.

Part 1: Backend Django Architecture
Hey Cursor, generate the Django models, serializers, and views for this backend system. Ensure all relationships are clean and production-ready.

1. Database Schema (models.py)
Python
from django.db import models
from django.contrib.auth.models import User

class Project(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=255, default="Untitled Masterpiece")
    current_text = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class Character(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="characters")
    name = models.CharField(max_length=150)
    age = models.CharField(max_length=50, blank=True)
    archetype = models.CharField(max_length=100, blank=True) # Mapped to the field next to Age
    motivation = models.TextField(blank=True)
    secret = models.TextField(blank=True)
    defining_flaw = models.TextField(blank=True)
    avatar_index = models.IntegerField(default=0)

class StoryPrompt(models.Model):
    setting = models.CharField(max_length=255)
    protagonist = models.CharField(max_length=255)
    inciting_incident = models.CharField(max_length=255)

class WorldNote(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="world_notes")
    location_details = models.TextField(blank=True)
    flora_fauna = models.TextField(blank=True)
    magic_system = models.TextField(blank=True)
Part 2: Frontend Angular Dashboard Layout
Hey Cursor, build the unified dashboard interface matching the layout, headers, and UI widgets exactly as seen in image_86a122.jpg.

1. Global Navigation Header
Left Brand: FormatLab

Center Navigation Items: Creative Workspace | Plot Generator | Character Creator | Knowledge Base

Right Settings: Language Dropdown (Русский / English), Theme Toggle (Light / Dark), Logout Button (Выйти).

2. Layout Distribution Grid
Implement a layout split into a flexible columns system mirroring image_86a122.jpg:

Left Main Column (40% width): Active Text Editor & Preview area. Includes an option for a scenic graphic background block anchored at the bottom.

Right Widget Container (60% width): A CSS Grid containing the operational widgets.

Part 3: Widget Components Specification
Widget A: Story Starter (Plot Generator)
UI Controls:

Text field display area reading: "Current Prompt: [Generated Text Here]"

A card slot rendering a conceptual landscape thumbnail matching the environment description.

A switch toggle for "Random Seed".

A numerical input counter labeled "Cambon:" initialized to 100.

Action footer buttons: [↓ RTF] and [↓ EPUB].

Cursor Logic Instruction: Generate a TypeScript utility that randomly combines a setting, protagonist, and inciting_incident array element into a coherent string when the user toggles or randomizes the panel.

Widget B: Character Lab
Form Inputs Layout:

Name (Full line input)

Age + Archetype/AM (Two columns inline split)

Motivation (Full line input)

Secret (Full line input)

Defining Flaw (Full line input)

Profile Grid Selector: A sub-grid of 8 profile placeholder silhouettes. Selecting a silhouette binds an index integer to the character database record.

Widget C: World Builder
Visual Element: Displays an illustrative topographic map frame.

Expandable Data Accordions:

Location Details

Flora/Fauna

Magic System Notes

Widget D: Templates Gallery & Document Structure Matrix
Quick Templates Selection: Three large shortcut blocks:

Scene Structure (Icon + Text)

Dialogue Flow (Icon + Text)

Chapter Arc (Icon + Text)

Interaction: Clicking a template injects pre-formatted markdown template strings (e.g., ### Chapter Arc Structure\n- Hook: \n- Climax: ) straight into the Left Main Text Editor.

Document Grid Matrix: A 2x3 matrix of layout configuration icons at the bottom right corner used for fast canvas restructuring.

Part 4: Step-by-Step Implementation Sequence for Cursor Composer
To execute this clean build, copy-paste these individual prompts step-by-step into Cursor:

Step 1: Create the Backend Data Architecture
Prompt for Cursor Composer:
Please generate the full Django REST Framework application based on the models.py structural layout provided above. Include the serializers.py and views.py sets configuring ViewSets for CRUD access to Projects, Characters, and WorldNotes. Do not include any verbose code comments or unneeded boilerplate text.

Step 2: Build the Frontend View Layout Component
Prompt for Cursor Composer:
Create an Angular dashboard view component that implements the multi-column panel view layout matching image_86a122.jpg. The header must feature the exact elements (FormatLab, the 4 primary workflow views, and language/theme drop-downs). Implement the left panel for the active writer view block, and use a responsive CSS Grid layout for the right pane cards (Story Starter, Character Lab, World Builder, and Templates Gallery).

Step 3: Implement Inter-Widget Event Handling
Prompt for Cursor Composer:
Write the Angular TypeScript controller logic handling widget interactions. Implement the Template Gallery card click listeners so that selecting Scene Structure, Dialogue Flow, or Chapter Arc immediately populates the main left editor window with ready-to-write boilerplate structures. Implement the data binding for the form fields in Character Lab to dynamically track entries. Use semantic CSS styles that replicate the soft pale blue accents and clean square outlines present in image_86a122.jpg.

