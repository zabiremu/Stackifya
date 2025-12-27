<?php
namespace App\Services;

final class TradeMeEnums
{
    // PublishedState
    public const DRAFT   = 'Draft';
    public const EXTERNAL= 'External';

    // EmploymentType (examples)
    public const FULL_TIME = 'FullTime';
    public const PART_TIME = 'PartTime';
    public const CONTRACT  = 'Contract';
    public const CASUAL    = 'Casual';

    // EmploymentDurationType (examples)
    public const PERMANENT = 'Permanent';
    public const TEMPORARY = 'Temporary';
    public const FIXED_TERM= 'FixedTerm';

    // PayType
    public const SALARY = 'Salary';
    public const HOURLY = 'Hourly';
}
