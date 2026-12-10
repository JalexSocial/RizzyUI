// Derived from TailwindVariants.NET (https://github.com/Denny09310/tailwind-variants-dotnet), MIT License.
// See THIRD-PARTY-NOTICES.md at the repository root.

using Microsoft.Extensions.DependencyInjection;
using TailwindMerge.Extensions;

namespace RizzyUI.Variants;

/// <summary>
/// Registers the variants engine (<see cref="TwVariants"/>) and Tailwind Merge. <c>AddRizzyUI</c> calls this.
/// </summary>
internal static class VariantsServiceCollectionExtensions
{
    /// <summary>
    /// Adds <see cref="TwVariants"/> and Tailwind Merge to <paramref name="services"/>.
    /// </summary>
    /// <param name="services">The service collection to add the services to.</param>
    /// <returns>The same <see cref="IServiceCollection"/>, for chaining.</returns>
    public static IServiceCollection AddRizzyUIVariants(this IServiceCollection services)
    {
        services.AddTailwindMerge();
        services.AddSingleton<TwVariants>();
        return services;
    }
}
