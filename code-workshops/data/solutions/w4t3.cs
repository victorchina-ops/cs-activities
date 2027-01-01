using System;

class Program
{
    static void Main()
    {
        int temp = int.Parse(Console.ReadLine());
        if (temp == 999)
        {
            Console.WriteLine("אין מדידות");
        }
        else
        {
            int max = temp;
            bool warm = false;
            while (temp != 999)
            {
                if (temp > max)
                {
                    max = temp;
                }
                if (temp > -15)
                {
                    warm = true;
                }
                temp = int.Parse(Console.ReadLine());
            }
            Console.WriteLine("הטמפרטורה הגבוהה ביותר: " + max);
            if (warm)
            {
                Console.WriteLine("אזהרה: המקפיא התחמם");
            }
            else
            {
                Console.WriteLine("המקפיא תקין");
            }
        }
    }
}