using Microsoft.AspNetCore.Mvc.ModelBinding;
using System.Globalization;
using System.Text.RegularExpressions;

namespace FinanceSystem.Infrastructure
{
    /// <summary>
    /// Binder cho các ô lãi suất nhập theo đơn vị %/năm.
    /// Quy ước duy nhất: số nguyên (8) hoặc số thập phân dùng dấu phẩy (8,5).
    /// Mọi ký tự khác chữ số và dấu "," (kể cả dấu chấm) đều bị từ chối,
    /// nên "8.5" không bị hiểu nhầm thành 85 hay 8,5.
    /// Giá trị trả về giữ nguyên đơn vị %: nhập 8 → 8m.
    /// </summary>
    public class PercentRateModelBinder : IModelBinder
    {
        private static readonly Regex Allowed =
            new(@"^(\d+(,\d*)?|,\d+)$", RegexOptions.Compiled);

        public Task BindModelAsync(ModelBindingContext bindingContext)
        {
            var valueProviderResult = bindingContext.ValueProvider
                .GetValue(bindingContext.ModelName);

            if (valueProviderResult == ValueProviderResult.None)
                return Task.CompletedTask;

            bindingContext.ModelState.SetModelValue(
                bindingContext.ModelName, valueProviderResult);

            var raw = valueProviderResult.FirstValue;

            if (string.IsNullOrWhiteSpace(raw))
            {
                bindingContext.Result = ModelBindingResult.Success(0m);
                return Task.CompletedTask;
            }

            var cleaned = raw.Trim();

            if (Allowed.IsMatch(cleaned)
                && decimal.TryParse(cleaned.Replace(',', '.'),
                    NumberStyles.AllowDecimalPoint,
                    CultureInfo.InvariantCulture, out var result))
            {
                bindingContext.Result = ModelBindingResult.Success(result);
            }
            else
            {
                bindingContext.ModelState.AddModelError(
                    bindingContext.ModelName,
                    "Lãi suất chỉ được nhập chữ số và dấu phẩy (,). Ví dụ: 8 hoặc 8,5.");
            }

            return Task.CompletedTask;
        }
    }
}
