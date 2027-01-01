using System;

class Program
{
    static void Main()
    {
        int days = 0;
        int sum = 0;
        int steps = int.Parse(Console.ReadLine());
        while (steps != -1)
        {
            days = days + 1;
            sum = sum + steps;
            steps = int.Parse(Console.ReadLine());
        }
        if (days > 0)
        {
            Console.WriteLine("ימים: " + days);
            Console.WriteLine("סך הכול צעדים: " + sum);
            Console.WriteLine("ממוצע ליום: " + (double)sum / days);
        }
        else
        {
            Console.WriteLine("לא הוקלדו ימים");
        }
    }
}