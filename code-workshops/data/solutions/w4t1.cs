using System;
class Program
{
    static void Main()
    {
        int errors = 0;
        int players = int.Parse(Console.ReadLine());
        while (players < 2 || players > 6)
        {
            errors = errors + 1;
            Console.WriteLine("מספר לא תקין, נסו שוב");
            players = int.Parse(Console.ReadLine());
        }
        Console.WriteLine("שחקנים: " + players);
        Console.WriteLine("ניסיונות שגויים: " + errors);
    }
}