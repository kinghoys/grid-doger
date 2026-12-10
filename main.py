"""Entry point for the Grid Dodger AI training GUI."""

import tkinter as tk
from gui import GridDodgerApp


def main() -> None:
    root = tk.Tk()
    GridDodgerApp(root)
    root.deiconify()
    root.lift()
    root.attributes("-topmost", True)
    root.after(250, lambda: root.attributes("-topmost", False))
    root.mainloop()


if __name__ == "__main__":
    main()
